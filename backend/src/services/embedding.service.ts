import { config } from '../config/index.js';
import { isPlaceholderValue } from '../utils/credentials.js';

export class EmbeddingService {
  private modelName: string;
  private hfToken: string;
  private dimension: number;
  private usingFallback = false;

  constructor() {
    this.modelName = config.embeddings.modelName;
    const rawToken = config.embeddings.huggingFaceApiKey;
    this.hfToken = isPlaceholderValue(rawToken) ? '' : rawToken;
    this.dimension = config.embeddings.dimension;
  }

  /**
   * True when the last embedding call had to use the deterministic local
   * fallback encoder because the HuggingFace API was unavailable.
   */
  isUsingFallback(): boolean {
    return this.usingFallback;
  }

  /**
   * Generates vector embeddings for a array of text strings.
   * Target model: BAAI/bge-small-en (384 dimensions)
   */
  async embedDocuments(texts: string[]): Promise<number[][]> {
    if (texts.length === 0) return [];

    try {
      const embeddings = await this.fetchHuggingFaceEmbeddings(texts);
      this.usingFallback = false;
      return embeddings;
    } catch (error) {
      console.warn(`HuggingFace API embedding request failed for ${this.modelName}, switching to fallback feature encoder:`, (error as Error).message);
      this.usingFallback = true;
      return texts.map((text) => this.generateFallbackEmbedding(text));
    }
  }

  /**
   * Generates vector embedding for a single query text.
   */
  async embedQuery(text: string): Promise<number[]> {
    try {
      const queryWithPrefix = `Represent this sentence for searching relevant passages: ${text}`;
      const embeddings = await this.fetchHuggingFaceEmbeddings([queryWithPrefix]);
      this.usingFallback = false;
      return embeddings[0];
    } catch (error) {
      this.usingFallback = true;
      return this.generateFallbackEmbedding(text);
    }
  }

  private async fetchHuggingFaceEmbeddings(texts: string[]): Promise<number[][]> {
    const url = `https://api-inference.huggingface.co/pipeline/feature-extraction/${encodeURIComponent(this.modelName)}`;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (this.hfToken) {
      headers['Authorization'] = `Bearer ${this.hfToken}`;
    }

    const response = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        inputs: texts,
        options: { wait_for_model: true },
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`HuggingFace API HTTP error ${response.status}: ${errorText}`);
    }

    const result = (await response.json()) as any;

    if (Array.isArray(result) && result.length > 0) {
      // Check if output is array of 384 numbers or array of arrays
      if (typeof result[0] === 'number') {
        return [result as number[]];
      } else if (Array.isArray(result[0]) && typeof result[0][0] === 'number') {
        return result as number[][];
      } else if (Array.isArray(result[0]) && Array.isArray(result[0][0])) {
        // Mean pooling token embeddings to sentence embedding
        return result.map((tokenEmbeddings: number[][]) => this.meanPooling(tokenEmbeddings));
      }
    }

    throw new Error('Unexpected embedding payload format returned from HuggingFace API');
  }

  private meanPooling(tokenEmbeddings: number[][]): number[] {
    const dim = tokenEmbeddings[0].length;
    const mean = new Array(dim).fill(0);
    for (const tokenVec of tokenEmbeddings) {
      for (let d = 0; d < dim; d++) {
        mean[d] += tokenVec[d];
      }
    }
    for (let d = 0; d < dim; d++) {
      mean[d] /= tokenEmbeddings.length;
    }
    return this.normalizeVector(mean);
  }

  /**
   * Deterministic semantic feature extraction fallback (384 dimensions)
   * Ensures offline resilience and instant zero-dependency testing.
   */
  private generateFallbackEmbedding(text: string): number[] {
    const vec = new Array(this.dimension).fill(0);
    const cleaned = text.toLowerCase().replace(/[^\w\s]/g, '');
    const words = cleaned.split(/\s+/).filter(Boolean);

    for (let i = 0; i < words.length; i++) {
      const word = words[i];
      let hash = 0;
      for (let j = 0; j < word.length; j++) {
        hash = (hash << 5) - hash + word.charCodeAt(j);
        hash |= 0;
      }

      for (let d = 0; d < this.dimension; d++) {
        const charCode = word.charCodeAt(d % word.length) || 1;
        const val = Math.sin(hash + d * 0.1) * Math.cos(charCode * 0.2);
        vec[d] += val;
      }
    }

    return this.normalizeVector(vec);
  }

  private normalizeVector(vec: number[]): number[] {
    const magnitude = Math.sqrt(vec.reduce((sum, val) => sum + val * val, 0));
    if (magnitude === 0) return vec;
    return vec.map((val) => val / magnitude);
  }
}

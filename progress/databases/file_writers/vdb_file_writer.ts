// vdb_file_writer.ts
import { mkdir, readdir, readFile, writeFile, rename } from "fs/promises";
import { join } from "path";
import { randomUUID } from "crypto";

export interface VDBOptions {
  lazyLoad?: boolean;
  lazyLoadPrefix?: string;
  folderStructure?: boolean;
}

export interface VectorRecord {
  id: string;
  vector: number[];
  metadata?: Record<string, any>;
  [key: string]: any;
}

export class VDB_FILE_WRITER {
  private basePath: string;
  private lazyLoad: boolean;
  private lazyLoadPrefix: string;
  private folderStructure: boolean;
  private tableIndexes: Map<string, Map<string, number>>; // table -> id -> line number
  private tablePaths: Map<string, string>;

  constructor(dbPath: string, options: VDBOptions = {}) {
    this.basePath = dbPath;
    this.lazyLoad = options.lazyLoad || false;
    this.lazyLoadPrefix = options.lazyLoadPrefix || "_lazy";
    this.folderStructure = options.folderStructure !== false;
    this.tableIndexes = new Map();
    this.tablePaths = new Map();
  }

  async init(): Promise<void> {
    await mkdir(this.basePath, { recursive: true });
    
    if (this.folderStructure) {
      await this.initFolderStructure();
    } else {
      await this.initFlatStructure();
    }
  }

  private async initFolderStructure(): Promise<void> {
    const entries = await readdir(this.basePath, { withFileTypes: true });
    
    for (const entry of entries) {
      if (entry.isDirectory()) {
        const tableName = entry.name;
        const tablePath = join(this.basePath, tableName);
        
        if (this.lazyLoad && tableName.endsWith(this.lazyLoadPrefix)) {
          this.tablePaths.set(tableName.replace(this.lazyLoadPrefix, ""), tablePath);
          continue;
        }
        
        await this.loadTableIndex(tableName, tablePath);
      }
    }
  }

  private async initFlatStructure(): Promise<void> {
    const entries = await readdir(this.basePath, { withFileTypes: true });
    
    for (const entry of entries) {
      if (entry.isFile() && entry.name.endsWith(".jsonl")) {
        const tableName = entry.name.replace(".jsonl", "");
        const tablePath = join(this.basePath, entry.name);
        
        if (this.lazyLoad && tableName.endsWith(this.lazyLoadPrefix)) {
          this.tablePaths.set(tableName.replace(this.lazyLoadPrefix, ""), tablePath);
          continue;
        }
        
        await this.loadTableIndex(tableName, tablePath);
      }
    }
  }

  private async loadTableIndex(tableName: string, tablePath: string): Promise<void> {
    const dataFile = this.folderStructure
      ? join(tablePath, "data.jsonl")
      : tablePath;
    
    const index = new Map<string, number>();
    
    try {
      const content = await readFile(dataFile, "utf-8");
      const lines = content.split("\n");
      
      for (let i = 0; i < lines.length; i++) {
        if (lines[i].trim()) {
          try {
            const row = JSON.parse(lines[i]);
            index.set(row.id, i);
          } catch {
            // Skip malformed
          }
        }
      }
    } catch {
      // Empty table
    }
    
    this.tableIndexes.set(tableName, index);
    this.tablePaths.set(tableName, tablePath);
  }

  private getDataFile(tablePath: string): string {
    return this.folderStructure
      ? join(tablePath, "data.jsonl")
      : tablePath;
  }

  async createTable(tableName: string): Promise<void> {
    const tablePath = this.folderStructure
      ? join(this.basePath, tableName)
      : this.basePath;
    
    if (this.folderStructure) {
      await mkdir(tablePath, { recursive: true });
      await writeFile(
        join(tablePath, "data.jsonl"),
        "",
        "utf-8"
      );
    }
    
    this.tableIndexes.set(tableName, new Map());
    this.tablePaths.set(tableName, tablePath);
  }

  async insert(tableName: string, row: Omit<VectorRecord, "id">): Promise<VectorRecord> {
    await this.ensureTableLoaded(tableName);
    
    const newRow: VectorRecord = {
      id: randomUUID(),
      ...row
    };
    
    const tablePath = this.tablePaths.get(tableName)!;
    const dataFile = this.getDataFile(tablePath);
    const line = JSON.stringify(newRow) + "\n";
    
    // Append to file
    await writeFile(dataFile, line, { flag: "a" });
    
    // Update index
    const index = this.tableIndexes.get(tableName)!;
    const content = await readFile(dataFile, "utf-8");
    const lineNumber = content.split("\n").length - 2;
    index.set(newRow.id, lineNumber);
    
    return newRow;
  }

  async update(tableName: string, id: string, updates: Partial<VectorRecord>): Promise<VectorRecord | null> {
    await this.ensureTableLoaded(tableName);
    
    const index = this.tableIndexes.get(tableName)!;
    const lineNumber = index.get(id);
    
    if (lineNumber === undefined) {
      return null;
    }
    
    const tablePath = this.tablePaths.get(tableName)!;
    const dataFile = this.getDataFile(tablePath);
    const content = await readFile(dataFile, "utf-8");
    const lines = content.split("\n");
    
    const existingRow = JSON.parse(lines[lineNumber]);
    const updatedRow = { ...existingRow, ...updates, id };
    
    lines[lineNumber] = JSON.stringify(updatedRow);
    
    // Atomic write
    const tempFile = `${dataFile}.tmp.${randomUUID()}`;
    await writeFile(tempFile, lines.join("\n"), "utf-8");
    await rename(tempFile, dataFile);
    
    return updatedRow;
  }

  async delete(tableName: string, id: string): Promise<boolean> {
    await this.ensureTableLoaded(tableName);
    
    const index = this.tableIndexes.get(tableName)!;
    const lineNumber = index.get(id);
    
    if (lineNumber === undefined) {
      return false;
    }
    
    const tablePath = this.tablePaths.get(tableName)!;
    const dataFile = this.getDataFile(tablePath);
    const content = await readFile(dataFile, "utf-8");
    const lines = content.split("\n");
    
    lines.splice(lineNumber, 1);
    
    // Atomic write
    const tempFile = `${dataFile}.tmp.${randomUUID()}`;
    await writeFile(tempFile, lines.join("\n"), "utf-8");
    await rename(tempFile, dataFile);
    
    // Rebuild index
    await this.loadTableIndex(tableName, tablePath);
    
    return true;
  }

  async findById(tableName: string, id: string): Promise<VectorRecord | null> {
    await this.ensureTableLoaded(tableName);
    
    const index = this.tableIndexes.get(tableName)!;
    const lineNumber = index.get(id);
    
    if (lineNumber === undefined) {
      return null;
    }
    
    const tablePath = this.tablePaths.get(tableName)!;
    const dataFile = this.getDataFile(tablePath);
    const content = await readFile(dataFile, "utf-8");
    const lines = content.split("\n");
    
    if (lineNumber < lines.length) {
      return JSON.parse(lines[lineNumber]);
    }
    
    return null;
  }

  async findAll(tableName: string): Promise<VectorRecord[]> {
    await this.ensureTableLoaded(tableName);
    
    const tablePath = this.tablePaths.get(tableName)!;
    const dataFile = this.getDataFile(tablePath);
    const content = await readFile(dataFile, "utf-8");
    
    return content
      .split("\n")
      .filter(line => line.trim())
      .map(line => JSON.parse(line));
  }

  async findByMetadata(tableName: string, field: string, value: any): Promise<VectorRecord[]> {
    const allRows = await this.findAll(tableName);
    return allRows.filter(row => row.metadata && row.metadata[field] === value);
  }

  private async ensureTableLoaded(tableName: string): Promise<void> {
    if (!this.tableIndexes.has(tableName)) {
      const tablePath = this.tablePaths.get(tableName);
      if (tablePath) {
        await this.loadTableIndex(tableName, tablePath);
      } else {
        throw new Error(`Table ${tableName} not found`);
      }
    }
  }

  async listTables(): Promise<string[]> {
    return Array.from(this.tableIndexes.keys());
  }

  async close(): Promise<void> {
    this.tableIndexes.clear();
    this.tablePaths.clear();
  }
}

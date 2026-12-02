// tdb_file_writer.ts
import { mkdir, readdir, readFile, writeFile, rename } from "fs/promises";
import { join } from "path";
import { randomUUID } from "crypto";

export interface TDBOptions {
  lazyLoad?: boolean;
  lazyLoadPrefix?: string;
  folderStructure?: boolean;
}

export interface TemporalRowRecord {
  id: string;
  valid_from: string;
  valid_to: string | null;
  tx_from: string;
  tx_to: string | null;
  [key: string]: any;
}

export class TDB_FILE_WRITER {
  private basePath: string;
  private lazyLoad: boolean;
  private lazyLoadPrefix: string;
  private folderStructure: boolean;
  private tableIndexes: Map<string, Map<string, number[]>>; // table -> id -> line numbers (all versions)
  private tablePaths: Map<string, string>;

  constructor(dbPath: string, options: TDBOptions = {}) {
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
    
    const index = new Map<string, number[]>();
    
    try {
      const content = await readFile(dataFile, "utf-8");
      const lines = content.split("\n");
      
      for (let i = 0; i < lines.length; i++) {
        if (lines[i].trim()) {
          try {
            const row = JSON.parse(lines[i]);
            
            if (!index.has(row.id)) {
              index.set(row.id, []);
            }
            index.get(row.id)!.push(i);
            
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

  async insert(tableName: string, row: Omit<TemporalRowRecord, "id" | "tx_from" | "tx_to">): Promise<TemporalRowRecord> {
    await this.ensureTableLoaded(tableName);
    
    const newRow: TemporalRowRecord = {
      id: randomUUID(),
      tx_from: new Date().toISOString(),
      tx_to: null,
      ...row
    };
    
    const tablePath = this.tablePaths.get(tableName)!;
    const dataFile = this.getDataFile(tablePath);
    const line = JSON.stringify(newRow) + "\n";
    
    // Append only
    await writeFile(dataFile, line, { flag: "a" });
    
    // Update index
    const index = this.tableIndexes.get(tableName)!;
    const content = await readFile(dataFile, "utf-8");
    const lineNumber = content.split("\n").length - 2;
    
    if (!index.has(newRow.id)) {
      index.set(newRow.id, []);
    }
    index.get(newRow.id)!.push(lineNumber);
    
    return newRow;
  }

  async update(tableName: string, id: string, updates: Partial<TemporalRowRecord>): Promise<TemporalRowRecord | null> {
    await this.ensureTableLoaded(tableName);
    
    const index = this.tableIndexes.get(tableName)!;
    const lineNumbers = index.get(id);
    
    if (!lineNumbers || lineNumbers.length === 0) {
      return null;
    }
    
    // Get the latest version
    const latestLineNumber = lineNumbers[lineNumbers.length - 1];
    const tablePath = this.tablePaths.get(tableName)!;
    const dataFile = this.getDataFile(tablePath);
    const content = await readFile(dataFile, "utf-8");
    const lines = content.split("\n");
    
    const existingRow = JSON.parse(lines[latestLineNumber]);
    
    // Create new version
    const newVersion: TemporalRowRecord = {
      ...existingRow,
      ...updates,
      id,
      tx_from: new Date().toISOString(),
      tx_to: null
    };
    
    // Append new version
    const line = JSON.stringify(newVersion) + "\n";
    await writeFile(dataFile, line, { flag: "a" });
    
    // Update index
    const newContent = await readFile(dataFile, "utf-8");
    const newLineNumber = newContent.split("\n").length - 2;
    index.get(id)!.push(newLineNumber);
    
    return newVersion;
  }

  async delete(tableName: string, id: string): Promise<boolean> {
    await this.ensureTableLoaded(tableName);
    
    const index = this.tableIndexes.get(tableName)!;
    const lineNumbers = index.get(id);
    
    if (!lineNumbers || lineNumbers.length === 0) {
      return false;
    }
    
    // Get the latest version
    const latestLineNumber = lineNumbers[lineNumbers.length - 1];
    const tablePath = this.tablePaths.get(tableName)!;
    const dataFile = this.getDataFile(tablePath);
    const content = await readFile(dataFile, "utf-8");
    const lines = content.split("\n");
    
    const existingRow = JSON.parse(lines[latestLineNumber]);
    
    // Create tombstone version
    const tombstone: TemporalRowRecord = {
      ...existingRow,
      tx_to: new Date().toISOString(),
      valid_to: new Date().toISOString()
    };
    
    // Append tombstone
    const line = JSON.stringify(tombstone) + "\n";
    await writeFile(dataFile, line, { flag: "a" });
    
    // Update index
    const newContent = await readFile(dataFile, "utf-8");
    const newLineNumber = newContent.split("\n").length - 2;
    index.get(id)!.push(newLineNumber);
    
    return true;
  }

  async findById(tableName: string, id: string): Promise<TemporalRowRecord | null> {
    await this.ensureTableLoaded(tableName);
    
    const index = this.tableIndexes.get(tableName)!;
    const lineNumbers = index.get(id);
    
    if (!lineNumbers || lineNumbers.length === 0) {
      return null;
    }
    
    // Return latest version
    const latestLineNumber = lineNumbers[lineNumbers.length - 1];
    const tablePath = this.tablePaths.get(tableName)!;
    const dataFile = this.getDataFile(tablePath);
    const content = await readFile(dataFile, "utf-8");
    const lines = content.split("\n");
    
    if (latestLineNumber < lines.length) {
      return JSON.parse(lines[latestLineNumber]);
    }
    
    return null;
  }

  async findByIdAllVersions(tableName: string, id: string): Promise<TemporalRowRecord[]> {
    await this.ensureTableLoaded(tableName);
    
    const index = this.tableIndexes.get(tableName)!;
    const lineNumbers = index.get(id);
    
    if (!lineNumbers || lineNumbers.length === 0) {
      return [];
    }
    
    const tablePath = this.tablePaths.get(tableName)!;
    const dataFile = this.getDataFile(tablePath);
    const content = await readFile(dataFile, "utf-8");
    const lines = content.split("\n");
    
    return lineNumbers
      .filter(lineNum => lineNum < lines.length)
      .map(lineNum => JSON.parse(lines[lineNum]));
  }

  async findAll(tableName: string): Promise<TemporalRowRecord[]> {
    await this.ensureTableLoaded(tableName);
    
    const tablePath = this.tablePaths.get(tableName)!;
    const dataFile = this.getDataFile(tablePath);
    const content = await readFile(dataFile, "utf-8");
    
    return content
      .split("\n")
      .filter(line => line.trim())
      .map(line => JSON.parse(line));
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

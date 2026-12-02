// tdb_file_writer.ts
import { mkdir, readdir, readFile, writeFile } from "fs/promises";
import { join } from "path";
import { randomUUID } from "crypto";
export class TDB_FILE_WRITER {
    basePath;
    lazyLoad;
    lazyLoadPrefix;
    folderStructure;
    tableIndexes; // table -> id -> line numbers (all versions)
    tablePaths;
    constructor(dbPath, options = {}) {
        this.basePath = dbPath;
        this.lazyLoad = options.lazyLoad || false;
        this.lazyLoadPrefix = options.lazyLoadPrefix || "_lazy";
        this.folderStructure = options.folderStructure !== false;
        this.tableIndexes = new Map();
        this.tablePaths = new Map();
    }
    async init() {
        await mkdir(this.basePath, { recursive: true });
        if (this.folderStructure) {
            await this.initFolderStructure();
        }
        else {
            await this.initFlatStructure();
        }
    }
    async initFolderStructure() {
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
    async initFlatStructure() {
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
    async loadTableIndex(tableName, tablePath) {
        const dataFile = this.folderStructure
            ? join(tablePath, "data.jsonl")
            : tablePath;
        const index = new Map();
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
                        index.get(row.id).push(i);
                    }
                    catch {
                        // Skip malformed
                    }
                }
            }
        }
        catch {
            // Empty table
        }
        this.tableIndexes.set(tableName, index);
        this.tablePaths.set(tableName, tablePath);
    }
    getDataFile(tablePath) {
        return this.folderStructure
            ? join(tablePath, "data.jsonl")
            : tablePath;
    }
    async createTable(tableName) {
        const tablePath = this.folderStructure
            ? join(this.basePath, tableName)
            : this.basePath;
        if (this.folderStructure) {
            await mkdir(tablePath, { recursive: true });
            await writeFile(join(tablePath, "data.jsonl"), "", "utf-8");
        }
        this.tableIndexes.set(tableName, new Map());
        this.tablePaths.set(tableName, tablePath);
    }
    async insert(tableName, row) {
        await this.ensureTableLoaded(tableName);
        const newRow = {
            id: randomUUID(),
            tx_from: new Date().toISOString(),
            tx_to: null,
            ...row
        };
        const tablePath = this.tablePaths.get(tableName);
        const dataFile = this.getDataFile(tablePath);
        const line = JSON.stringify(newRow) + "\n";
        // Append only
        await writeFile(dataFile, line, { flag: "a" });
        // Update index
        const index = this.tableIndexes.get(tableName);
        const content = await readFile(dataFile, "utf-8");
        const lineNumber = content.split("\n").length - 2;
        if (!index.has(newRow.id)) {
            index.set(newRow.id, []);
        }
        index.get(newRow.id).push(lineNumber);
        return newRow;
    }
    async update(tableName, id, updates) {
        await this.ensureTableLoaded(tableName);
        const index = this.tableIndexes.get(tableName);
        const lineNumbers = index.get(id);
        if (!lineNumbers || lineNumbers.length === 0) {
            return null;
        }
        // Get the latest version
        const latestLineNumber = lineNumbers[lineNumbers.length - 1];
        const tablePath = this.tablePaths.get(tableName);
        const dataFile = this.getDataFile(tablePath);
        const content = await readFile(dataFile, "utf-8");
        const lines = content.split("\n");
        const existingRow = JSON.parse(lines[latestLineNumber]);
        // Create new version
        const newVersion = {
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
        index.get(id).push(newLineNumber);
        return newVersion;
    }
    async delete(tableName, id) {
        await this.ensureTableLoaded(tableName);
        const index = this.tableIndexes.get(tableName);
        const lineNumbers = index.get(id);
        if (!lineNumbers || lineNumbers.length === 0) {
            return false;
        }
        // Get the latest version
        const latestLineNumber = lineNumbers[lineNumbers.length - 1];
        const tablePath = this.tablePaths.get(tableName);
        const dataFile = this.getDataFile(tablePath);
        const content = await readFile(dataFile, "utf-8");
        const lines = content.split("\n");
        const existingRow = JSON.parse(lines[latestLineNumber]);
        // Create tombstone version
        const tombstone = {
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
        index.get(id).push(newLineNumber);
        return true;
    }
    async findById(tableName, id) {
        await this.ensureTableLoaded(tableName);
        const index = this.tableIndexes.get(tableName);
        const lineNumbers = index.get(id);
        if (!lineNumbers || lineNumbers.length === 0) {
            return null;
        }
        // Return latest version
        const latestLineNumber = lineNumbers[lineNumbers.length - 1];
        const tablePath = this.tablePaths.get(tableName);
        const dataFile = this.getDataFile(tablePath);
        const content = await readFile(dataFile, "utf-8");
        const lines = content.split("\n");
        if (latestLineNumber < lines.length) {
            return JSON.parse(lines[latestLineNumber]);
        }
        return null;
    }
    async findByIdAllVersions(tableName, id) {
        await this.ensureTableLoaded(tableName);
        const index = this.tableIndexes.get(tableName);
        const lineNumbers = index.get(id);
        if (!lineNumbers || lineNumbers.length === 0) {
            return [];
        }
        const tablePath = this.tablePaths.get(tableName);
        const dataFile = this.getDataFile(tablePath);
        const content = await readFile(dataFile, "utf-8");
        const lines = content.split("\n");
        return lineNumbers
            .filter(lineNum => lineNum < lines.length)
            .map(lineNum => JSON.parse(lines[lineNum]));
    }
    async findAll(tableName) {
        await this.ensureTableLoaded(tableName);
        const tablePath = this.tablePaths.get(tableName);
        const dataFile = this.getDataFile(tablePath);
        const content = await readFile(dataFile, "utf-8");
        return content
            .split("\n")
            .filter(line => line.trim())
            .map(line => JSON.parse(line));
    }
    async ensureTableLoaded(tableName) {
        if (!this.tableIndexes.has(tableName)) {
            const tablePath = this.tablePaths.get(tableName);
            if (tablePath) {
                await this.loadTableIndex(tableName, tablePath);
            }
            else {
                throw new Error(`Table ${tableName} not found`);
            }
        }
    }
    async listTables() {
        return Array.from(this.tableIndexes.keys());
    }
    async close() {
        this.tableIndexes.clear();
        this.tablePaths.clear();
    }
}

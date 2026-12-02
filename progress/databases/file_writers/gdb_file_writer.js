// gdb_file_writer.ts
import { mkdir, readdir, readFile, writeFile, rename } from "fs/promises";
import { join } from "path";
import { randomUUID } from "crypto";
export class GDB_FILE_WRITER {
    basePath;
    lazyLoad;
    lazyLoadPrefix;
    folderStructure;
    nodeIndexes; // table -> node id -> line number
    edgeIndexes; // table -> edge id -> line number
    tablePaths;
    constructor(dbPath, options = {}) {
        this.basePath = dbPath;
        this.lazyLoad = options.lazyLoad || false;
        this.lazyLoadPrefix = options.lazyLoadPrefix || "_lazy";
        this.folderStructure = options.folderStructure !== false;
        this.nodeIndexes = new Map();
        this.edgeIndexes = new Map();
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
    async loadTableIndex(tableName, tablePath) {
        const nodesFile = join(tablePath, "nodes.jsonl");
        const edgesFile = join(tablePath, "edges.jsonl");
        const nodeIndex = new Map();
        const edgeIndex = new Map();
        // Load node index
        try {
            const content = await readFile(nodesFile, "utf-8");
            const lines = content.split("\n");
            for (let i = 0; i < lines.length; i++) {
                if (lines[i].trim()) {
                    try {
                        const node = JSON.parse(lines[i]);
                        nodeIndex.set(node.id, i);
                    }
                    catch {
                        // Skip malformed
                    }
                }
            }
        }
        catch {
            // Empty nodes file
        }
        // Load edge index
        try {
            const content = await readFile(edgesFile, "utf-8");
            const lines = content.split("\n");
            for (let i = 0; i < lines.length; i++) {
                if (lines[i].trim()) {
                    try {
                        const edge = JSON.parse(lines[i]);
                        edgeIndex.set(edge.id, i);
                    }
                    catch {
                        // Skip malformed
                    }
                }
            }
        }
        catch {
            // Empty edges file
        }
        this.nodeIndexes.set(tableName, nodeIndex);
        this.edgeIndexes.set(tableName, edgeIndex);
        this.tablePaths.set(tableName, tablePath);
    }
    async createTable(tableName) {
        const tablePath = this.folderStructure
            ? join(this.basePath, tableName)
            : join(this.basePath, tableName);
        await mkdir(tablePath, { recursive: true });
        await writeFile(join(tablePath, "nodes.jsonl"), "", "utf-8");
        await writeFile(join(tablePath, "edges.jsonl"), "", "utf-8");
        this.nodeIndexes.set(tableName, new Map());
        this.edgeIndexes.set(tableName, new Map());
        this.tablePaths.set(tableName, tablePath);
    }
    async insertNode(tableName, node) {
        await this.ensureTableLoaded(tableName);
        const newNode = {
            id: randomUUID(),
            ...node
        };
        const tablePath = this.tablePaths.get(tableName);
        const nodesFile = join(tablePath, "nodes.jsonl");
        const line = JSON.stringify(newNode) + "\n";
        // Append to nodes file
        await writeFile(nodesFile, line, { flag: "a" });
        // Update node index
        const nodeIndex = this.nodeIndexes.get(tableName);
        const content = await readFile(nodesFile, "utf-8");
        const lineNumber = content.split("\n").length - 2;
        nodeIndex.set(newNode.id, lineNumber);
        return newNode;
    }
    async insertEdge(tableName, edge) {
        await this.ensureTableLoaded(tableName);
        const newEdge = {
            id: randomUUID(),
            ...edge
        };
        const tablePath = this.tablePaths.get(tableName);
        const edgesFile = join(tablePath, "edges.jsonl");
        const line = JSON.stringify(newEdge) + "\n";
        // Append to edges file
        await writeFile(edgesFile, line, { flag: "a" });
        // Update edge index
        const edgeIndex = this.edgeIndexes.get(tableName);
        const content = await readFile(edgesFile, "utf-8");
        const lineNumber = content.split("\n").length - 2;
        edgeIndex.set(newEdge.id, lineNumber);
        return newEdge;
    }
    async updateNode(tableName, id, updates) {
        await this.ensureTableLoaded(tableName);
        const nodeIndex = this.nodeIndexes.get(tableName);
        const lineNumber = nodeIndex.get(id);
        if (lineNumber === undefined) {
            return null;
        }
        const tablePath = this.tablePaths.get(tableName);
        const nodesFile = join(tablePath, "nodes.jsonl");
        const content = await readFile(nodesFile, "utf-8");
        const lines = content.split("\n");
        const existingNode = JSON.parse(lines[lineNumber]);
        const updatedNode = { ...existingNode, ...updates, id };
        lines[lineNumber] = JSON.stringify(updatedNode);
        // Atomic write
        const tempFile = `${nodesFile}.tmp.${randomUUID()}`;
        await writeFile(tempFile, lines.join("\n"), "utf-8");
        await rename(tempFile, nodesFile);
        return updatedNode;
    }
    async updateEdge(tableName, id, updates) {
        await this.ensureTableLoaded(tableName);
        const edgeIndex = this.edgeIndexes.get(tableName);
        const lineNumber = edgeIndex.get(id);
        if (lineNumber === undefined) {
            return null;
        }
        const tablePath = this.tablePaths.get(tableName);
        const edgesFile = join(tablePath, "edges.jsonl");
        const content = await readFile(edgesFile, "utf-8");
        const lines = content.split("\n");
        const existingEdge = JSON.parse(lines[lineNumber]);
        const updatedEdge = { ...existingEdge, ...updates, id };
        lines[lineNumber] = JSON.stringify(updatedEdge);
        // Atomic write
        const tempFile = `${edgesFile}.tmp.${randomUUID()}`;
        await writeFile(tempFile, lines.join("\n"), "utf-8");
        await rename(tempFile, edgesFile);
        return updatedEdge;
    }
    async deleteNode(tableName, id) {
        await this.ensureTableLoaded(tableName);
        const nodeIndex = this.nodeIndexes.get(tableName);
        const lineNumber = nodeIndex.get(id);
        if (lineNumber === undefined) {
            return false;
        }
        const tablePath = this.tablePaths.get(tableName);
        const nodesFile = join(tablePath, "nodes.jsonl");
        const content = await readFile(nodesFile, "utf-8");
        const lines = content.split("\n");
        lines.splice(lineNumber, 1);
        // Atomic write
        const tempFile = `${nodesFile}.tmp.${randomUUID()}`;
        await writeFile(tempFile, lines.join("\n"), "utf-8");
        await rename(tempFile, nodesFile);
        // Rebuild node index
        await this.loadTableIndex(tableName, tablePath);
        return true;
    }
    async deleteEdge(tableName, id) {
        await this.ensureTableLoaded(tableName);
        const edgeIndex = this.edgeIndexes.get(tableName);
        const lineNumber = edgeIndex.get(id);
        if (lineNumber === undefined) {
            return false;
        }
        const tablePath = this.tablePaths.get(tableName);
        const edgesFile = join(tablePath, "edges.jsonl");
        const content = await readFile(edgesFile, "utf-8");
        const lines = content.split("\n");
        lines.splice(lineNumber, 1);
        // Atomic write
        const tempFile = `${edgesFile}.tmp.${randomUUID()}`;
        await writeFile(tempFile, lines.join("\n"), "utf-8");
        await rename(tempFile, edgesFile);
        // Rebuild edge index
        await this.loadTableIndex(tableName, tablePath);
        return true;
    }
    async findNodeById(tableName, id) {
        await this.ensureTableLoaded(tableName);
        const nodeIndex = this.nodeIndexes.get(tableName);
        const lineNumber = nodeIndex.get(id);
        if (lineNumber === undefined) {
            return null;
        }
        const tablePath = this.tablePaths.get(tableName);
        const nodesFile = join(tablePath, "nodes.jsonl");
        const content = await readFile(nodesFile, "utf-8");
        const lines = content.split("\n");
        if (lineNumber < lines.length) {
            return JSON.parse(lines[lineNumber]);
        }
        return null;
    }
    async findEdgeById(tableName, id) {
        await this.ensureTableLoaded(tableName);
        const edgeIndex = this.edgeIndexes.get(tableName);
        const lineNumber = edgeIndex.get(id);
        if (lineNumber === undefined) {
            return null;
        }
        const tablePath = this.tablePaths.get(tableName);
        const edgesFile = join(tablePath, "edges.jsonl");
        const content = await readFile(edgesFile, "utf-8");
        const lines = content.split("\n");
        if (lineNumber < lines.length) {
            return JSON.parse(lines[lineNumber]);
        }
        return null;
    }
    async findAllNodes(tableName) {
        await this.ensureTableLoaded(tableName);
        const tablePath = this.tablePaths.get(tableName);
        const nodesFile = join(tablePath, "nodes.jsonl");
        const content = await readFile(nodesFile, "utf-8");
        return content
            .split("\n")
            .filter(line => line.trim())
            .map(line => JSON.parse(line));
    }
    async findAllEdges(tableName) {
        await this.ensureTableLoaded(tableName);
        const tablePath = this.tablePaths.get(tableName);
        const edgesFile = join(tablePath, "edges.jsonl");
        const content = await readFile(edgesFile, "utf-8");
        return content
            .split("\n")
            .filter(line => line.trim())
            .map(line => JSON.parse(line));
    }
    async ensureTableLoaded(tableName) {
        if (!this.nodeIndexes.has(tableName) || !this.edgeIndexes.has(tableName)) {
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
        return Array.from(this.nodeIndexes.keys());
    }
    async close() {
        this.nodeIndexes.clear();
        this.edgeIndexes.clear();
        this.tablePaths.clear();
    }
}

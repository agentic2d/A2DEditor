export class FileOperationGeneration {
    private generation = 0;
    begin(): number {
        return ++this.generation;
    }
    accepts(ticket: number): boolean {
        return ticket === this.generation;
    }
    cancel(): void {
        this.generation++;
    }
}

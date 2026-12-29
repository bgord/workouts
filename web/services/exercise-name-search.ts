export class ExerciseNameSearch {
  static matches(name: string, search: string | null | undefined): boolean {
    const words = (search ?? "").toLowerCase().split(/\s+/);

    return words.every((word) => name.toLowerCase().includes(word));
  }
}

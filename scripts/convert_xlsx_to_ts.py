import pandas as pd
import json
import os


def convert_excel_to_ts(excel_path: str, output_ts_path: str):
    print(f"Чтение файла: {excel_path}")
    df = pd.read_excel(excel_path).fillna("—")

    models = []
    for index, row in df.iterrows():
        model_id = (
            str(row.get("Модель", f"model-{index}"))
            .lower()
            .replace(" ", "-")
            .replace(".", "-")
        )

        model = {
            "id": model_id,
            "country": str(row.get("Страна", "")),
            "developer": str(row.get("Разработчик", "")),
            "name": str(row.get("Модель", "")),
            "releaseDate": str(row.get("Дата выхода", "")),
            "architecture": str(row.get("Архитектура", "")),
            "size": str(row.get("Размер (всего / активные)", "")),
            "context": str(row.get("Контекст", "")),
            "license": str(row.get("Лицензия", "")),
            "elo": str(row.get("LMArena Elo", "")),
            "benchmarks": str(row.get("Основные бенчмарки", "")),
            "specialization": str(row.get("Специализация", "")),
            "hardware": str(row.get("Аппаратные требования", "")),
            "languages": str(row.get("Языки", "")),
        }

        source_url = str(row.get("Источник", ""))
        if source_url and source_url != "—":
            model["sourceUrl"] = source_url

        models.append(model)

    ts_content = """export interface LLMModel {
    id: string;
    country: string;
    developer: string;
    name: string;
    releaseDate: string;
    architecture: string;
    size: string;
    context: string;
    license: string;
    elo: string;
    benchmarks: string;
    specialization: string;
    hardware: string;
    languages: string;
    sourceUrl?: string;
}

export const llmKnowledgeBase: LLMModel[] = """

    ts_content += json.dumps(models, indent=4, ensure_ascii=False) + ";\n"
    os.makedirs(os.path.dirname(output_ts_path), exist_ok=True)

    with open(output_ts_path, "w", encoding="utf-8") as f:
        f.write(ts_content)

    print(f"Готово! Сгенерировано {len(models)} моделей.")
    print(f"Файл сохранен по пути: {output_ts_path}")


if __name__ == "__main__":
    SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
    EXCEL_FILE = os.path.join(SCRIPT_DIR, "LLM.xlsx")

    OUTPUT_TS = os.path.abspath(
        os.path.join(SCRIPT_DIR, "..", "app", "frontend", "src", "data", "llmModels.ts")
    )

    if os.path.exists(EXCEL_FILE):
        convert_excel_to_ts(EXCEL_FILE, OUTPUT_TS)
    else:
        print(
            f"Ошибка: Файл {EXCEL_FILE} не найден. Положите его в ту же папку, что и скрипт."
        )

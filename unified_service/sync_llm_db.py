import pandas as pd
from database import upsert_llm_model, get_db_connection


def clear_llm_table():
    """Полная очистка таблицы перед синхронизацией"""
    conn = get_db_connection()
    try:
        conn.execute("DELETE FROM llm_knowledge_base")
        conn.commit()
        print("Старые данные удалены. Начинается чистая загрузка...")
    except Exception as e:
        print(f"Ошибка при очистке таблицы: {e}")
    finally:
        conn.close()


def sync_excel_to_db():
    excel_path = r"E:\Projects\ostis-ann\problem-solver\py\scripts\LLM.xlsx"
    print(f"Reading data from {excel_path}...")

    try:
        clear_llm_table()
        df = pd.read_excel(excel_path).fillna("—")

        for _, row in df.iterrows():
            model_data = {
                "id": str(row["Модель"]).lower().replace(" ", "-").replace(".", "-"),
                "name": str(row["Модель"]),
                "developer": str(row["Разработчик"]),
                "country": str(row["Страна"]),
                "releaseDate": str(row["Дата выхода"]),
                "size": str(row["Размер (всего / активные)"]),
                "architecture": str(row["Архитектура"]),
                "context": str(row["Контекст"]),
                "elo": str(row["LMArena Elo"]),
                "languages": str(row["Языки"]),
                "specialization": str(row["Специализация"]),
                "hardware": str(row["Аппаратные требования"]),
                "benchmarks": str(row["Основные бенчмарки"]),
                "license": str(row["Лицензия"]),
                "sourceUrl": str(row["Источник"]),
            }
            upsert_llm_model(model_data)
            print(f"Добавлена модель: {model_data['name']}")

        print(
            "\nБаза знаний успешно синхронизирована! Теперь в ней только актуальные данные из Excel."
        )

    except Exception as e:
        print(f"Ошибка при синхронизации: {e}")


if __name__ == "__main__":
    sync_excel_to_db()

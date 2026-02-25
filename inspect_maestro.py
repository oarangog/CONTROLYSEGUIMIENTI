import pandas as pd
import json
import os
import glob

folder_path = "d:/Antigravity/Control_Seguimiento"
file_to_inspect = glob.glob(os.path.join(folder_path, "Aguas*.xlsx"))[0]

# Inspect the "MAESTRO" sheet
try:
    df_maestro = pd.read_excel(file_to_inspect, sheet_name="MAESTRO", nrows=10, header=None)
    results = {"MAESTRO": df_maestro.fillna("").astype(str).values.tolist()}
except Exception as e:
    results = {"Error": str(e)}

with open(os.path.join(folder_path, "maestro_analysis.json"), "w", encoding="utf-8") as f:
    json.dump(results, f, indent=2, ensure_ascii=False)

print("Maestro parse complete.")

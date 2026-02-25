import pandas as pd
import json
import os
import glob

folder_path = "d:/Antigravity/Control_Seguimiento"
file_to_inspect = glob.glob(os.path.join(folder_path, "Aguas*.xlsx"))[0]

# Inspect the "F-CS-02-1 CyS" sheet
try:
    df_cys = pd.read_excel(file_to_inspect, sheet_name="F-CS-02-1 CyS", nrows=15, header=None)
    results = {"F-CS-02-1 CyS": df_cys.fillna("").astype(str).values.tolist()}
except Exception as e:
    results = {"Error": str(e)}

with open(os.path.join(folder_path, "cys_analysis.json"), "w", encoding="utf-8") as f:
    json.dump(results, f, indent=2, ensure_ascii=False)

print("CyS parse complete.")

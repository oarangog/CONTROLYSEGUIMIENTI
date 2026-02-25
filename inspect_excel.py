import pandas as pd
import json
import os
import glob

folder_path = "d:/Antigravity/Control_Seguimiento"
file_to_inspect = glob.glob(os.path.join(folder_path, "Aguas*.xlsx"))[0]

# Get all sheets
xl = pd.ExcelFile(file_to_inspect)
sheet_names = xl.sheet_names

results = {"sheet_names": sheet_names}

for sheet in sheet_names:
    df = pd.read_excel(file_to_inspect, sheet_name=sheet, nrows=35, header=None)
    results[sheet] = df.fillna("").astype(str).values.tolist()

with open(os.path.join(folder_path, "excel_analysis2.json"), "w", encoding="utf-8") as f:
    json.dump(results, f, indent=2, ensure_ascii=False)

print("Second parse complete.")

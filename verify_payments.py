# verify_payments.py
# pip install pandas openpyxl
import re, pandas as pd

REF_RE = re.compile(r'(RUPP\d{8}-[A-Z]{2}-[0-9A-Z]{3}-\d{2})')

def load_statements(path):
    df = pd.read_csv(path) if path.endswith('.csv') else pd.read_excel(path)
    # សម្របសម្រួលឈ្មោះជួរ​កូឡុំ​តាមធនាគាររបស់អ្នក
    # Must have columns: Description, Amount (positive for incoming)
    df['Amount'] = (df['Amount'].astype(str)
                    .str.replace(r'[^\d\.-]','',regex=True).astype(float))
    df['RefID'] = df['Description'].astype(str).apply(
        lambda s: (REF_RE.search(s).group(1) if REF_RE.search(s) else None)
    )
    return df

def load_regs(path):
    df = pd.read_csv(path) if path.endswith('.csv') else pd.read_excel(path)
    # Expect columns: refid, amount, name, ...
    df['key'] = df['amount'].astype(float).astype(int).astype(str) + '|' + df['refid']
    return df

def verify(reg_csv, stmt_csv, out_csv='match_report.csv'):
    regs = load_regs(reg_csv)
    stm  = load_statements(stmt_csv)
    stm = stm[stm['RefID'].notna() & (stm['Amount']>0)]
    stm['key'] = stm['Amount'].astype(float).astype(int).astype(str) + '|' + stm['RefID']

    regs['paid'] = regs['key'].isin(set(stm['key']))
    report = regs.copy()
    report.to_csv(out_csv, index=False)
    print("Saved:", out_csv)
    print("Paid:", report['paid'].sum(), "/", len(report))

if __name__ == '__main__':
    # Example:
    # python verify_payments.py registrations.csv statements.csv
    import sys
    if len(sys.argv)<3:
        print("Usage: python verify_payments.py registrations.csv statements.csv")
        raise SystemExit(1)
    verify(sys.argv[1], sys.argv[2])

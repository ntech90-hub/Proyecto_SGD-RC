from pathlib import Path
import re

root = Path(r"C:\Users\jhonatan.moreno\source\repos\Proyecto_SGD-RC\backend\src")
changed = []

block_patterns = [
	re.compile(r"(?m)^\s*/// <summary>\r?\n\s*/// Representa la entidad o concepto de .*?\r?\n\s*/// </summary>\r?\n(?:\s*/// <param name=.*?</param>\r?\n)*"),
	re.compile(r"(?m)^\s*/// <summary>\r?\n\s*/// Ejecuta la operación asociada con .*?\r?\n\s*/// </summary>\r?\n(?:\s*/// <param name=.*?</param>\r?\n)*(?:\s*/// <returns>\r?\n(?:\s*/// .*?\r?\n)*\s*/// </returns>\r?\n)?"),
]

for file in root.rglob("*.cs"):
	if any(part in ("Migrations", "obj", "bin") for part in file.parts):
		continue
	raw = file.read_bytes()
	bom = raw.startswith(b"\xef\xbb\xbf")
	text = raw.decode("utf-8-sig") if bom else raw.decode("utf-8")
	new = text
	for pattern in block_patterns:
		new = pattern.sub("", new)
	if new != text:
		file.write_bytes(new.encode("utf-8-sig") if bom else new.encode("utf-8"))
		changed.append(str(file))

print("Cleaned", len(changed), "files")
for path in changed:
	print(path)

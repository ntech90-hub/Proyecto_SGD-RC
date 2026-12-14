from pathlib import Path
import re

root = Path(r"C:\Users\jhonatan.moreno\source\repos\Proyecto_SGD-RC\backend\src")
changed = []

type_re = re.compile(r"^\s*public\s+(?:(?:sealed|abstract|static|partial|readonly)\s+)*(class|interface|record|enum|struct)\s+(\w+)")
method_re = re.compile(r"^\s*public\s+(?![^=;]*\b(?:class|interface|record|struct|enum)\b)[^=;]*\b(\w+)\s*\(")
property_re = re.compile(r"^\s*public\s+(?![^{}]*\b(?:class|interface|record|struct|enum)\b)[^=;{}]+\s+(\w+)\s*(?:\{|=>)")
field_re = re.compile(r"^\s*public\s+(?:(?:const|static|readonly|required)\s+)*[^;]+\s+(\w+)\s*;")


def indent(line):
	return re.match(r"^\s*", line).group(0)


def has_xml_near(lines, i):
	for j in range(max(0, i - 12), i):
		if "///" in lines[j]:
			return True
	return False

for file in root.rglob("*.cs"):
	if any(part in ("Migrations", "obj", "bin") for part in file.parts):
		continue
	raw = file.read_bytes()
	bom = raw.startswith(b"\xef\xbb\xbf")
	text = raw.decode("utf-8-sig") if bom else raw.decode("utf-8")
	newline = "\r\n" if "\r\n" in text else "\n"
	lines = text.splitlines()
	output = []

	for i, line in enumerate(lines):
		tm = type_re.match(line)
		if tm:
			if not has_xml_near(lines, i):
				pad = indent(line)
				output.append(pad + "/// <summary>")
				output.append(pad + f"/// Representa la entidad o concepto de {tm.group(2)} utilizado por la aplicación.")
				output.append(pad + "/// </summary>")
			output.append(line)
			continue

		mm = method_re.match(line)
		if mm:
			name = mm.group(1)
			if not has_xml_near(lines, i):
				pad = indent(line)
				output.append(pad + "/// <summary>")
				output.append(pad + f"/// Ejecuta la operación asociada con {name}.")
				output.append(pad + "/// </summary>")
			output.append(line)
			continue

		pm = property_re.match(line)
		if pm:
			name = pm.group(1)
			if not has_xml_near(lines, i):
				pad = indent(line)
				output.append(pad + "/// <summary>")
				output.append(pad + f"/// Obtiene o establece el valor de {name}.")
				output.append(pad + "/// </summary>")
			output.append(line)
			continue

		fm = field_re.match(line)
		if fm:
			name = fm.group(1)
			if not has_xml_near(lines, i):
				pad = indent(line)
				output.append(pad + "/// <summary>")
				output.append(pad + f"/// Representa el valor público {name}.")
				output.append(pad + "/// </summary>")
			output.append(line)
			continue

		output.append(line)

	new_text = newline.join(output)
	if text.endswith(newline):
		new_text += newline
	if new_text != text:
		file.write_bytes(new_text.encode("utf-8-sig") if bom else new_text.encode("utf-8"))
		changed.append(str(file))

print("Completed", len(changed), "files")
for path in changed:
	print(path)

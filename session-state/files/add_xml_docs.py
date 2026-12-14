from pathlib import Path
import re

root = Path(r"C:\Users\jhonatan.moreno\source\repos\Proyecto_SGD-RC\backend\src")
excluded = ("Migrations", "obj", "bin")
changed_files = []

type_re = re.compile(r"^\s*public\s+(?:(?:sealed|abstract|static|partial|readonly|record|ref)\s+)*(?:(class|interface|record|enum|struct))\s+(\w+)")
method_re = re.compile(r"^\s*public\s+(?!.*\b(?:class|interface|record|struct|enum)\b)(?P<signature>[^=;]+?)\b(?P<name>\w+)\s*\((?P<params>[^)]*)")
property_re = re.compile(r"^\s*public\s+(?!.*\b(?:class|interface|record|struct|enum)\b)([^=;{}]+?)\s+(\w+)\s*(?:\{|=>)")
field_re = re.compile(r"^\s*public\s+(?:(?:const|static|readonly|required)\s+)*[^;]+?\s+(\w+)\s*;")


def split_declared_name(line):
	m = re.search(r"\b(?:class|interface|record|struct|enum)\s+(\w+)", line)
	return m.group(1) if m else None


def parameter_names(text):
	names = []
	depth = 0
	current = ""
	parts = []
	for ch in text:
		if ch in "<([{" :
			depth += 1
			current += ch
		elif ch in ">)]}" :
			depth -= 1
			current += ch
		elif ch == ',' and depth == 0:
			parts.append(current.strip())
			current = ""
		else:
			current += ch
	if current.strip():
		parts.append(current.strip())
	for part in parts:
		part = re.sub(r"^(?:this\s+|ref\s+|out\s+|in\s+|params\s+)", "", part.strip())
		m = re.search(r"(?:^|\s)(\w+)\s*(?:=|$)", part)
		if m:
			names.append(m.group(1))
	return names


def has_existing_doc(lines, index):
	return index > 0 and lines[index - 1].strip().startswith("///")


def indent(line):
	return re.match(r"^\s*", line).group(0)

for file in root.rglob("*.cs"):
	if any(part in excluded for part in file.parts):
		continue

	raw = file.read_bytes()
	bom = raw.startswith(b"\xef\xbb\xbf")
	if bom:
		text = raw.decode("utf-8-sig")
	else:
		text = raw.decode("utf-8")
	newline = "\r\n" if "\r\n" in text else "\n"
	lines = text.splitlines()
	output = []

	for i, line in enumerate(lines):
		# Skip declarations already covered by XML documentation.
		if "public" not in line:
			output.append(line)
			continue

		tm = type_re.match(line)
		if tm:
			kind = tm.group(1)
			name = tm.group(2)
			if not has_existing_doc(lines, i):
				pad = indent(line)
				output.append(pad + "/// <summary>")
				output.append(pad + f"/// Representa la entidad o concepto de {name} utilizado por la aplicación.")
				output.append(pad + "/// </summary>")

			# Include primary-constructor parameter documentation when present.
			paren = line.find("(")
			close = line.find(")", paren + 1) if paren >= 0 else -1
			if paren >= 0:
				params_text = line[paren + 1:close] if close >= 0 else line[paren + 1:] if False else ""
				names = parameter_names(params_text)
				pad = indent(line)
				for pname in names:
					output.append(pad + f"/// <param name=\"{pname}\">Dato requerido para inicializar {name}.</param>")
			output.append(line)
			continue

		mm = method_re.match(line)
		if mm:
			name = mm.group("name")
			signature = mm.group("signature")
			if not has_existing_doc(lines, i):
				pad = indent(line)
				output.append(pad + "/// <summary>")
				output.append(pad + f"/// Ejecuta la operación asociada con {name}.")
				output.append(pad + "/// </summary>")

				params_text = mm.group("params")
				if ")" not in line:
					j = i + 1
					while j < len(lines) and ")" not in lines[j]:
						params_text += " " + lines[j].strip()
						j += 1
					if j < len(lines):
						params_text += " " + lines[j].split(")", 1)[0].strip()

				for pname in parameter_names(params_text):
					output.append(pad + f"/// <param name=\"{pname}\">Valor utilizado por la operación.</param>")

				return_match = re.search(r"\b(?:Task(?:<[^>]+>)?|ValueTask(?:<[^>]+>)?|IEnumerable<[^>]+>|IAsyncEnumerable<[^>]+>|IActionResult|ActionResult(?:<[^>]+>)?|[A-Za-z_]\w*(?:<[>,A-Za-z_?\.\]\[]+>)?)\s+" + re.escape(name) + r"\s*\(", line)
				if return_match:
					return_text = signature.strip()
					modifier_words = ("public", "static", "virtual", "override", "sealed", "async")
					for modifier in modifier_words:
						return_text = re.sub(r"^" + modifier + r"\b\s*", "", return_text)
					return_text = re.sub(r"\s+" + re.escape(name) + r"\s*$", "", return_text).strip()
					if return_text and return_text not in ("void", ""):
						output.append(pad + "/// <returns>")
						output.append(pad + "/// Una tarea o valor que representa el resultado de la operación.")
						output.append(pad + "/// </returns>")
			output.append(line)
			continue

		pm = property_re.match(line)
		if pm:
			name = pm.group(2)
			if not has_existing_doc(lines, i):
				pad = indent(line)
				output.append(pad + "/// <summary>")
				output.append(pad + f"/// Obtiene o establece el valor de {name}.")
				output.append(pad + "/// </summary>")
			output.append(line)
			continue

		fm = field_re.match(line)
		if fm:
			name = fm.group(1)
			if not has_existing_doc(lines, i):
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
		encoded = new_text.encode("utf-8-sig" if bom else "utf-8")
		file.write_bytes(encoded)
		changed_files.append(str(file))

print("Changed", len(changed_files), "files")
for path in changed_files:
	print(path)

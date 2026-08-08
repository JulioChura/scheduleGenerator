# script_contexto.py
import os
import datetime

# Extensiones a incluir (solo archivos de código relevantes)
EXTENSIONES = {'.html', '.css', '.js', '.vue', '.json', '.md', '.py', '.sh', '.bat', '.txt', '.xml', '.yaml', '.yml', '.toml', '.ini', '.cfg'}
EXCLUIR_DIRS = {'node_modules', 'dist', '.git', '__pycache__', 'venv', 'env', '.vscode', '.idea', 'build', 'coverage'}

def obtener_archivos(directorio):
    archivos = []
    for root, dirs, files in os.walk(directorio):
        # Excluir directorios
        dirs[:] = [d for d in dirs if d not in EXCLUIR_DIRS]
        for file in files:
            ext = os.path.splitext(file)[1].lower()
            if ext in EXTENSIONES:
                ruta = os.path.join(root, file)
                archivos.append(ruta)
    return sorted(archivos)

def generar_markdown(archivos, directorio_raiz):
    contenido = []
    contenido.append("# Contexto del Proyecto - Generador de Horarios")
    contenido.append(f"*Generado el {datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')}*")
    contenido.append("\nEste documento contiene el código fuente completo del proyecto.\n")

    for ruta in archivos:
        # Ruta relativa para mostrar
        relativa = os.path.relpath(ruta, directorio_raiz)
        # Determinar lenguaje para bloque de código
        ext = os.path.splitext(ruta)[1].lower()
        if ext in ['.html']:
            lang = 'html'
        elif ext in ['.css']:
            lang = 'css'
        elif ext in ['.js']:
            lang = 'javascript'
        elif ext in ['.vue']:
            lang = 'vue'
        elif ext in ['.json']:
            lang = 'json'
        elif ext in ['.py']:
            lang = 'python'
        elif ext in ['.sh']:
            lang = 'bash'
        elif ext in ['.bat']:
            lang = 'batch'
        elif ext in ['.md']:
            lang = 'markdown'
        else:
            lang = ''

        # Leer contenido
        try:
            with open(ruta, 'r', encoding='utf-8') as f:
                code = f.read()
        except Exception as e:
            code = f"[Error al leer el archivo: {e}]"

        contenido.append(f"## 📄 `{relativa}`")
        if code.strip():
            contenido.append(f"```{lang}")
            contenido.append(code)
            contenido.append("```")
        else:
            contenido.append("*El archivo está vacío.*")
        contenido.append("")  # Línea en blanco entre archivos

    return "\n".join(contenido)

def main():
    directorio_actual = os.getcwd()
    print(f"📁 Escaneando el directorio: {directorio_actual}")
    archivos = obtener_archivos(directorio_actual)
    if not archivos:
        print("⚠️ No se encontraron archivos de código.")
        return

    print(f"✅ Encontrados {len(archivos)} archivos.")
    markdown = generar_markdown(archivos, directorio_actual)

    # Guardar archivo de salida
    salida = "contexto_proyecto.md"
    with open(salida, 'w', encoding='utf-8') as f:
        f.write(markdown)

    print(f"📄 Contexto guardado en '{salida}' (tamaño: {len(markdown)} caracteres).")

if __name__ == "__main__":
    main()
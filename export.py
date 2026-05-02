import os
import zipfile

def zipdir(path, ziph):
    # Carpetas a ignorar (Pesadas innecesariamente)
    ignore_dirs = {
        'node_modules', 
        '__pycache__', 
        'venv', 
        '.env', 
        '.git',
        '.vscode',
        'dist',
        'build'
    }

    print("Preparando archivo ZIP. Ignorando carpetas pesadas como node_modules y ficheros autogenerados...")

    for root, dirs, files in os.walk(path):
        # Excluir las carpetas que no queremos
        dirs[:] = [d for d in dirs if d not in ignore_dirs]
        
        for file in files:
            file_path = os.path.join(root, file)
            # Ignorar el propio script de exportacion y si ya habia un zip existente
            if file == 'export.py' or file == 'Proyecto_Completo.zip' or file.endswith('.pyc'):
                continue
                
            # Escribir dentro del ZIP respetando la ruta relativa
            rel_path = os.path.relpath(file_path, path)
            ziph.write(file_path, rel_path)

if __name__ == '__main__':
    project_dir = os.path.dirname(os.path.abspath(__file__))
    zip_filename = os.path.join(project_dir, 'Proyecto_Completo.zip')
    
    with zipfile.ZipFile(zip_filename, 'w', zipfile.ZIP_DEFLATED) as zipf:
        zipdir(project_dir, zipf)
        
    print(f"¡Éxito! Proyecto empaquetado en: {zip_filename}")

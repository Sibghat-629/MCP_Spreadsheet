# files_server.py — MCP File System Server
# Provides tools for reading, writing, and listing files in a specific directory

import os
import shutil
from mcp.server.fastmcp import FastMCP

# Define a safe working directory (defaulting to a 'data' folder in the agent directory)
# Or just the project root for convenience in this client
BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))

mcp = FastMCP("Files")

def get_safe_path(relative_path: str):
    """Ensure the path is within the project directory for safety"""
    # Simply sanitize it - in a real app, you'd want stricter controls
    abs_path = os.path.abspath(os.path.join(BASE_DIR, relative_path))
    if not abs_path.startswith(BASE_DIR):
        raise ValueError(f"Access denied: {relative_path} is outside the allowed directory.")
    return abs_path

@mcp.tool()
def list_files(path: str = ".") -> str:
    """List all files and directories in the given path"""
    try:
        abs_path = get_safe_path(path)
        if not os.path.exists(abs_path):
            return f"Error: Path {path} does not exist."
        
        items = os.listdir(abs_path)
        result = []
        for item in items:
            full_path = os.path.join(abs_path, item)
            is_dir = os.path.isdir(full_path)
            prefix = "[DIR] " if is_dir else "[FILE] "
            result.append(f"{prefix}{item}")
        
        return "\n".join(result) if result else "Directory is empty."
    except Exception as e:
        return f"Error: {str(e)}"

@mcp.tool()
def read_file(path: str) -> str:
    """Read the contents of a file"""
    try:
        abs_path = get_safe_path(path)
        if not os.path.isfile(abs_path):
            return f"Error: {path} is not a file or does not exist."
        
        with open(abs_path, 'r', encoding='utf-8') as f:
            return f.read()
    except Exception as e:
        return f"Error: {str(e)}"

@mcp.tool()
def write_file(path: str, content: str) -> str:
    """Write content to a file (creates or overwrites)"""
    try:
        abs_path = get_safe_path(path)
        # Ensure directory exists
        os.makedirs(os.path.dirname(abs_path), exist_ok=True)
        
        with open(abs_path, 'w', encoding='utf-8') as f:
            f.write(content)
        return f"File '{path}' written successfully."
    except Exception as e:
        return f"Error: {str(e)}"

@mcp.tool()
def append_to_file(path: str, content: str) -> str:
    """Append content to an existing file"""
    try:
        abs_path = get_safe_path(path)
        if not os.path.exists(abs_path):
            # If not exist, write it
            return write_file(path, content)
        
        with open(abs_path, 'a', encoding='utf-8') as f:
            f.write("\n" + content)
        return f"Content appended to '{path}'."
    except Exception as e:
        return f"Error: {str(e)}"

@mcp.tool()
def delete_file(path: str) -> str:
    """Delete a file or directory"""
    try:
        abs_path = get_safe_path(path)
        if os.path.isdir(abs_path):
            shutil.rmtree(abs_path)
            return f"Directory '{path}' and all its contents deleted."
        elif os.path.isfile(abs_path):
            os.remove(abs_path)
            return f"File '{path}' deleted."
        else:
            return f"Error: '{path}' does not exist."
    except Exception as e:
        return f"Error: {str(e)}"

if __name__ == "__main__":
    mcp.run(transport="stdio")

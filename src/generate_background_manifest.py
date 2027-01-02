import json
from pathlib import Path

SUPPORTED_IMAGE_EXTENSIONS = {
    ".avif",
    ".bmp",
    ".gif",
    ".jpeg",
    ".jpg",
    ".png",
    ".svg",
    ".webp",
}


def generate_background_manifest(background_directory, manifest_path):
    if not background_directory.is_dir():
        raise FileNotFoundError(
            "Background image directory does not exist: " + str(background_directory)
        )

    filenames = sorted(
        (
            path.name
            for path in background_directory.iterdir()
            if path.is_file() and path.suffix.lower() in SUPPORTED_IMAGE_EXTENSIONS
        ),
        key=str.casefold,
    )
    if not filenames:
        raise RuntimeError("No supported background images found in " + str(background_directory))

    manifest_path.parent.mkdir(parents=True, exist_ok=True)
    manifest_path.write_text(json.dumps(filenames, indent=2) + "\n", encoding="utf-8")
    return filenames


if __name__ == "__main__":
    repository_root = Path(__file__).resolve().parent.parent
    background_directory = repository_root / "resources" / "images" / "bgs"
    manifest_path = background_directory / "backgrounds.json"
    generated_filenames = generate_background_manifest(background_directory, manifest_path)
    print("Generated background index with " + str(len(generated_filenames)) + " image(s).")

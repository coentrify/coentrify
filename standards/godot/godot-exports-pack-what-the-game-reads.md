# Godot Exports Pack What The Game Reads

A Godot export packs the imported resources, so a script reads a source asset through `load()`, or the preset's include filter packs the file it reads by its path.

## Why

A Godot export packs each asset as its imported resource, and leaves the source file behind unless the preset's include filter names it. A script that opens the source by its path works in the editor and fails in the build: a model never found, a font fallen back to the default.

## How To Apply

- A script reads a model, a font or an image through `load()` or `preload()`, which reach the imported resource in the editor and in the build.
- A read of the source file itself, such as `FileAccess.open()`, `GLTFDocument.append_from_file()`, `FontFile.load_dynamic_font()` or `Image.load()` on a `res://` path, needs the file in the export's `include_filter`.
- A file read on purpose at runtime, such as a level in a format of the game's own, is named in `include_filter` in `export_presets.cfg`, for every preset.

## The Check

- A static check scans the scripts for those source reads of a `res://` path with a source extension, such as `.glb`, `.gltf`, `.fbx`, `.ttf`, `.otf`, `.png` or `.jpg`.
- The check refuses a read whose path no preset's `include_filter` matches, and names the script, the line, this standard and the fix: read it through `load()`, or add the file to the include filter.
- A path the check cannot read, such as one built at runtime, is named for the builder's reading, never passed silently.

## Related

- [Checks Run The Shipped Build](../gamedev/checks-run-the-shipped-build.md)

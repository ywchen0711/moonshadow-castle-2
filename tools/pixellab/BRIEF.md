# PixelLab production brief — 月影城 II (generation only, no game code)

Source of truth: `tools/pixellab/spec.json` (characters, monsters, bosses, environment). Record every result in
`tools/pixellab/manifest.json` → `entries[<spec id>] = {object|character, facing, anims{name: display_name}}`.
Write the manifest after every batch so work survives interruption. 16 monsters are already done (see manifest).

## Monsters and bosses (non-humanoid or humanoid alike) — objects
1. Bases: `create_1_direction_object(view="sidescroller", size=S, item_descriptions=[...], description="gothic Castlevania-like dark-fantasy monster, side view facing right, crisp dark outline, detailed shading", common prompt)`.
   One call fills a grid of candidates, ONE PER item description: size ≤42 → 64 slots, 43-85 → 16 slots, 86-170 → 4 slots. Group spec entries by
   their `size` (32 → size 32, 48 → 48, 64 → 64, 96 → 96, bosses 96/128 → 96/128) and pass up to the slot count of descriptions per call
   (description text = spec description up to " Side view"). Cost 10 gens per call (128 is also 10; check the receipt).
   Slots beyond your list are filler: do NOT select them.
2. `get_object` the review sheet, check each slot matches its description (silhouette, colours, recognisable creature). Then
   `select_object_frames(indices=[the good ones], common_tag="mc2")` — each becomes its own object; the new ids come back IN INDEX ORDER.
   A bad slot: re-include that description in a later call (one retry), else keep the best.
3. Record `facing` by looking: "right" if it faces right, "left" if left, "none" for symmetric/front blobs. Do not try to fix facing; the build flips.
4. Animations: `animate_object(object_id, mode="v3", frame_count=N, display_name=<anim name>, animation_description=...)` for each anim the spec
   lists for that entry (spec gives frames + motion). Frame counts must be even (4-16): round odd counts up. Start every grounded creature's prompt with
   "side view, stays in profile: ". Flyers: "hovers"/"flies" motions. Cost ~1 gen each (≥96px ≈ 2-4).
5. QC: `pixelart_workbench join object:<id>:unknown:<anim> ... --as rows` per creature (≤1024 px wide). Redo once only if it turns to the camera,
   melts, or loses the creature's look — redo under name `<anim>x` and record `anims[<anim>] = "<anim>x"`.

## Characters (Rowan, Seline, Grim) — humanoids
`create_character` (v3, size 48, view "side" if offered else "low top-down", outline "selective outline", detail "high detail") with the spec
description, then `animate_character(mode="v3", directions=["east"], animation_name=<anim>)` per spec anim, prompt prefixed with
"side view, body stays turned to the right in profile the entire time: ". Use templates for run/walk/idle if they fit. Record as `character`.

## Rules
- At most 8 of your own jobs in flight (another agent shares the account's 20 slots). On "slots full", wait_for_jobs then retry.
- Never delete objects/characters. Never touch game code or other folders.
- Environment images are NOT in scope for this brief.
- On a transient tool/classifier error, retry once; if it persists, save the manifest and stop with a report.
- Final report (≤300 words): counts done per kind, any entries missing or weak, total gens used (get_balance before/after).

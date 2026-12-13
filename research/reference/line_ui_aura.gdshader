shader_type canvas_item;

// Calm-computing radial lantern aura + soft dark under-halo backing.
// Floats smoothly above the 2pt pixel-art plane without pixelation bleed.

uniform vec4 halo_color : source_color = vec4(0.91, 0.74, 0.49, 1.0);
uniform float halo_opacity : hint_range(0.0, 1.0) = 0.24;
uniform float under_halo_opacity : hint_range(0.0, 1.0) = 0.45;
uniform float pulse_gain : hint_range(0.5, 1.5) = 1.0;

void fragment() {
    vec2 p = (UV - vec2(0.5)) * 2.0;
    float d = length(p);
    // Subtle dark backing directly behind the monoline icon for figure-ground contrast
    float dark_core = smoothstep(0.72, 0.15, d) * under_halo_opacity * 0.48;
    // Soft radial lantern aura falling smoothly to zero before quad edge
    float glow = pow(clamp(1.0 - d, 0.0, 1.0), 2.1) * halo_opacity * pulse_gain;
    vec3 col = mix(vec3(0.031, 0.039, 0.055), halo_color.rgb, clamp(glow / max(glow + dark_core, 0.0001), 0.0, 1.0));
    float alpha = clamp(max(dark_core, glow), 0.0, 0.85);
    COLOR = vec4(col, alpha);
}

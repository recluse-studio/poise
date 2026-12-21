"""Check a wordless UI without evaluating consumer code."""
from __future__ import annotations

from html.parser import HTMLParser
import json
import os
from pathlib import Path
import re
from .bundle import get, load, inspect_lock, LOCK
from .ignore import is_ignored, load_ignore_patterns

SPEC = load("spec/poise.json")
TIMES = SPEC["time"]
TONES = set(SPEC["surfaces"].values()) | set(SPEC["inks"].values())
WEIGHTS = {SPEC["geometry"]["stroke"], SPEC["geometry"]["hairline"]}
NEUTRAL = set("transparent currentcolor inherit unset none white black gray grey canvastext canvas buttontext buttonface highlight highlighttext initial revert".split())
# CSS named colours with unequal RGB components, including shorthand paints.
# Keep this data local so the portable tool needs only the standard library.
NAMED_HUES = frozenset("""
aliceblue antiquewhite aqua aquamarine azure beige bisque blanchedalmond blue blueviolet brown
burlywood cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan darkblue darkcyan
darkgoldenrod darkgreen darkkhaki darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon
darkseagreen darkslateblue darkslategray darkslategrey darkturquoise darkviolet deeppink deepskyblue
dodgerblue firebrick floralwhite forestgreen fuchsia ghostwhite gold goldenrod green greenyellow
honeydew hotpink indianred indigo ivory khaki lavender lavenderblush lawngreen lemonchiffon lightblue
lightcoral lightcyan lightgoldenrodyellow lightgreen lightpink lightsalmon lightseagreen lightskyblue
lightslategray lightslategrey lightsteelblue lightyellow lime limegreen linen magenta maroon
mediumaquamarine mediumblue mediumorchid mediumpurple mediumseagreen mediumslateblue mediumspringgreen
mediumturquoise mediumvioletred midnightblue mintcream mistyrose moccasin navajowhite navy oldlace
olive olivedrab orange orangered orchid palegoldenrod palegreen paleturquoise palevioletred papayawhip
peachpuff peru pink plum powderblue purple rebeccapurple red rosybrown royalblue saddlebrown salmon
sandybrown seagreen seashell sienna skyblue slateblue slategray slategrey snow springgreen steelblue
tan teal thistle tomato turquoise violet wheat yellow yellowgreen
""".split())
WAIT = re.compile(
    r"""(?:\[(?:data-)?(?:waiting|breathe)(?:\s*=\s*["']?true["']?)?\]"""
    r"""|\[data-(?:state|step)\s*=\s*["']?waiting["']?\]"""
    r"""|[.#](?:waiting|poise-wait|oldest-question)(?![\w-]))""", re.I)
MOVING = re.compile(r"(?<![\w-])(?:transform|translate|rotate|scale|left|right|top|bottom|inset|offset-path)\b", re.I)
CSS_IMPORT = re.compile(r"""@import\s+(?:url\(\s*)?["']?([^"'\s);]+)""", re.I)
JS_IMPORT = re.compile(
    r"""(?:^|[;\n])\s*(?:import|export)\s*(?:\(\s*|[^;\n"']*?\bfrom\s*)?["'](\.{1,2}/[^"']+)["']""")
LITERAL = r"""(?P<quote>["'\x60])(?P<literal>(?:\\.|(?!(?P=quote)).)*)(?P=quote)"""
LABEL = re.compile(r"""\baria-label(?:ledby)?\s*=\s*("[^"]*"|'[^']*'|\{[^}]*\})""")
# Ignore quoted angle brackets and inline expressions such as onClick={() => act()}.
START_TAG = re.compile(
    r"""<([A-Za-z][\w.:-]*)(?=[\s/>])((?:[^<>"'{}]|"[^"]*"|'[^']*'|\{(?:[^{}]|\{[^{}]*\})*\})*)>""")
TEXT_CONTENT = re.compile(r"[^<{]+")
CONTROL_ROLE = re.compile(
    r"""\brole\s*=\s*["'](?:button|slider|link|switch|checkbox|radio|menuitem|tab)["']""")
EMPTY_NAME = re.compile(r"""^(?:["'\x60]\s*["'\x60]|null|undefined|false)?$""")
COLOR = re.compile(r"#[0-9a-f]{3,8}\b|(?:rgba?|hsla?|hwb|lch|lab|oklch|oklab|color)\([^)]*\)",re.I)
DURATION = re.compile(r"(?<![\w.-])(-?(?:\d+\.?\d*|\.\d+))\s*(ms|s)\b",re.I)


def chromatic(token):
    token = token.lower()
    if token in TONES or token in NEUTRAL:
        return False
    if token.startswith("#"):
        v = token[1:]
        if len(v) in (3,4):
            v = "".join(c*2 for c in v)
        return len(v) not in (6,8) or len(set(bytes.fromhex(v[:6]))) != 1
    amounts = re.findall(r"[-+]?(?:\d+\.?\d*|\.\d+)",token)
    if token.startswith("rgb"):
        return len(amounts)<3 or len(set(map(float,amounts[:3]))) > 1
    if token.startswith("hsl"):
        return len(amounts)<2 or float(amounts[1]) != 0
    return True


def stroke(value, issue):
    try:
        ok = float(value.removesuffix("px")) in WEIGHTS
    except ValueError:
        ok = value in ("var(--poise-stroke)","var(--poise-hairline)")
    if not ok:
        issue("STROKE",f"Use a 1.5 or 1 unit stroke, found {value}")


def waiting_selector(selector):
    # An animation shared with a non-waiting selector has another owner.
    return all(WAIT.search(re.sub(r":not\([^)]*\)", "", part)) for part in selector.split(","))


def check_css(source, issue):
    for block in re.sub(r"/\*.*?\*/","",source,flags=re.S).split("}"):
        selector, _, body = block.rpartition("{")
        for key,value in re.findall(r"(?:^|;)\s*([\w-]+)\s*:\s*([^;}]+)", body):
            key = key.lower()
            value = value.lower().replace("!important","").strip()
            for color in COLOR.findall(value):
                if chromatic(color):
                    issue("COLOR_STATE",f"Unexpected {color} in {key}")
            direct = key in ("color","background","background-color","fill","stroke","border-color","outline-color")
            if direct and re.fullmatch("[a-z]+",value):
                if value not in NEUTRAL:
                    issue("COLOR_STATE",f"Unexpected {key} {value}")
            elif direct or key.startswith(("border","background","outline","--")) or key in (
                    "box-shadow","text-shadow","filter","stop-color","flood-color"):
                # Allow variable names and URLs such as --red-ink or url(red.svg).
                paint = re.sub(r"""url\([^)]*\)|"[^"]*"|'[^']*'""", "", value)
                for name in re.findall(r"(?<![\w.-])[a-z]+(?![\w-])", paint):
                    if name in NAMED_HUES:
                        issue("COLOR_STATE",f"Unexpected {name} in {key}")
            if key == "stroke-width":
                stroke(value, issue)
            if key in ("stroke-linecap", "stroke-linejoin") and value not in ("round", "inherit"):
                issue("STROKE", "Use round caps and joins")
            if key in ("transform","translate","scale","rotate","offset-path") and value not in ("none","initial"):
                issue("MOTION","Keep the control fixed in place")
            if key=="content" and value.strip("\"' "):
                issue("VISIBLE_PROSE","CSS generated content is visible")
            if key.startswith(("animation","transition","--")):
                if key.startswith("transition") and MOVING.search(value):
                    issue("MOTION","Keep the control fixed during the transition")
                if key.startswith("transition") and "--poise-breath)" in value:
                    issue("LOOP_OWNER","Reserve the breathing interval for waiting animations")
                for number, unit in DURATION.findall(value):
                    ms = float(number)*(1000 if unit=="s" else 1)
                    if key.startswith("--poise-") and key[8:] in TIMES:
                        if ms!=TIMES[key[8:]]:
                            issue("TIMING",f"{key} differs from the release")
                    elif ms not in (0,TIMES["answer"],TIMES["settle"]) and not (
                            ms==TIMES["breath"] and key.startswith("animation") and waiting_selector(selector)):
                        issue("TIMING",f"Unexpected duration {number}{unit} in {key}")
                if re.search(r"(?:bounce|slide|spring|spin)",value):
                    issue("MOTION","Sliding, bounce and spin are outside the UI grammar")
                if key.startswith("animation") and ("infinite" in value or "--poise-breath)" in value):
                    if not waiting_selector(selector):
                        issue("LOOP_OWNER","Only a waiting control may breathe")
                    if "infinite" in value and "--poise-breath)" not in value and not re.search(r"\b(?:4s|4000ms)\b",value):
                        issue("TIMING","Use a four second waiting cycle")
                if key in ("animation","transition","animation-duration","transition-duration"):
                    for ref in re.findall(r"var\((--[\w-]+)",value):
                        if ref not in {"--poise-answer","--poise-settle","--poise-breath",
                                       "--poise-answercurve","--poise-settlecurve","--poise-breathcurve"}:
                            issue("TIMING",f"Unknown timing token {ref}")


def check_style_property(name, value, issue):
    """Apply the stylesheet rules to the same property in a DOM or JSX style."""
    if name == "cssText":
        check_css(value,issue)
        return
    key = re.sub(r"[A-Z]",lambda m: "-" + m[0].lower(),name)
    check_css(f"element{{{key}:{value}}}",issue)


def check_control_names(text, issue):
    """Bind a name to its own element, including when the next button is unnamed."""
    count = 0
    for element in START_TAG.finditer(text):
        tag, attrs = element.groups()
        if tag in ("button","label","span","p","small","a","div","strong","h1","h2") and not attrs.rstrip().endswith("/"):
            label = TEXT_CONTENT.match(text,element.end())
            if label and label[0].strip():
                issue("VISIBLE_PROSE","Remove visible text from the wordless view")
        if re.search(r"""\b(?:title|placeholder)\s*=\s*\{?\s*["'][^"']+["']""",attrs):
            issue("VISIBLE_PROSE","Remove the visible prompt or tooltip")
        for style in re.findall(r"\bstyle\s*=\s*\{\{(.*?)\}\}", attrs, re.S):
            for prop in re.finditer(r"""(?:^|,)\s*["']?([\w-]+)["']?\s*:\s*""" + LITERAL,style):
                check_style_property(prop[1],prop["literal"],issue)
        if not (tag in ("button","input","select","textarea","summary")
                or (tag == "a" and re.search(r"\bhref\s*=",attrs))
                or CONTROL_ROLE.search(attrs) or re.search(r"\bonClick\s*=",attrs)):
            continue
        count += 1
        label = LABEL.search(attrs)
        hidden = re.search(r"""\baria-hidden\s*=\s*(?:\{\s*true\s*\}|["']true["'])""", attrs)
        if hidden or not label or EMPTY_NAME.fullmatch(label[1].strip("{} \t\n")):
            issue("MISSING_LABEL","Name every wordless control and expose it to assistive technology")
    for block in re.split(r"\bButton\s*(?=[({])", text)[1:]:
        count += 1
        label = re.search(r"\.accessibilityLabel\s*\(\s*(?:Text\(\s*)?([^\n)]*)", block)
        if not label or EMPTY_NAME.fullmatch(label[1].strip()):
            issue("MISSING_LABEL","Provide the SwiftUI button name")
    for name, constructor in re.findall(
            r"""\b(\w+)\s*:?=\s*(document\.createElement\(\s*["']button["']|(?:Button|TextureButton|CheckBox|LinkButton)\.new\()""", text):
        count += 1
        prop = (r"""ariaLabel\s*=\s*|setAttribute\(\s*["']aria-label(?:ledby)?["']\s*,\s*"""
                if constructor.startswith("document") else
                r"""accessibility_name\s*=\s*|set\(\s*["']accessibility_name["']\s*,\s*""")
        label = re.search(rf"\b{re.escape(name)}\.(?:{prop})([^\n;)]+)", text)
        if not label or EMPTY_NAME.fullmatch(label[1].strip()):
            issue("MISSING_LABEL",f"Name the button {name}")

    # PoiseTile.configure supplies the mark's spoken name when its label is omitted.
    aliases = {"PoiseTile", *re.findall(
        r"""(?m)^\s*const\s+(\w+)\s*:?=\s*preload\(["'](?:[^"']*/)?tile\.gd["']\)""", text)}
    for name, kind in re.findall(r"\b(\w+)\s*:?=\s*(\w+)\.new\(", text):
        if kind not in aliases:
            continue
        count += 1
        args = re.search(rf"\b{re.escape(name)}\.configure\(\s*([^,\n)]+)(?:,\s*([^,\n)]+))?",text)
        if not args:
            issue("MISSING_LABEL",f"Configure the Poise tile {name}")
            continue
        mark = args[1].strip()
        if mark.startswith(("'",'"')):
            if mark.strip("'\"") not in (*SPEC["marks"],"index","placed"):
                issue("MARK",f"Unknown Poise mark {mark}")
        elif not args[2] or EMPTY_NAME.fullmatch(args[2].strip()):
            issue("MISSING_LABEL",f"Give {name} a spoken name for its current mark")
    return count


def check_web_changes(text, issue):
    """Review literal DOM edits without running code from the target application."""
    for change in re.finditer(r"""\.(?:setAttribute|setProperty)\(\s*["']([\w-]+)["']\s*,\s*""" + LITERAL, text):
        key, value = change[1].lower(), change["literal"].strip()
        if key in ("title","placeholder") and value:
            issue("VISIBLE_PROSE", "Remove the visible prompt or tooltip")
        elif key in ("aria-label","aria-labelledby") and not value:
            issue("MISSING_LABEL","An accessible name cannot be empty")
        elif key == "style":
            check_css(value,issue)
        else:
            check_css(f"element{{{key}:{value}}}",issue)
    for attr in re.finditer(r"""\.(?:innerText|textContent|innerHTML|text|tooltip_text|placeholder|title)\s*=\s*""" + LITERAL, text):
        if re.sub(r"<[^>]*>", "", attr["literal"]).strip():
            issue("VISIBLE_PROSE","A literal assigns visible text or a tooltip")
    for prop in re.finditer(r"\.style\.(\w+)\s*=\s*" + LITERAL,text):
        check_style_property(prop[1],prop["literal"],issue)
    if re.search(r"""\.ariaLabel\s*=\s*(?:["']\s*["']|null|undefined)""",text):
        issue("MISSING_LABEL","An accessible name cannot be empty")
    for frames, options in re.findall(r"\.animate\(\s*(\[[^)]*?\]|\{[^)]*?\})\s*,\s*([^)]*)\)",text):
        if MOVING.search(frames) or re.search(r"\b(?:translate|rotate|scale)[XYZ]?\(", frames):
            issue("MOTION","Keep the control fixed during animation")
        interval = re.fullmatch(r"\s*([\d.]+)\s*",options)
        if interval and float(interval[1]) not in (0, TIMES["answer"], TIMES["settle"]):
            issue("TIMING","Use the response or settle time for a one-shot animation")
        if re.search(r"\biterations\s*:\s*Infinity\b",options):
            issue("LOOP_OWNER", "Use the waiting primitive for a repeating cue")


def check_script(text, issue):
    count = check_control_names(text, issue)
    check_web_changes(text, issue)
    # Names supplied to native accessibility APIs are spoken, never visible labels.
    text = re.sub(r'\.accessibility(?:Label|Value|Hint)\(\s*Text\("(?:\\.|[^"\\])*"\)\s*\)', '.accessibilityLabel()', text)
    if re.search(r"""\.help\(\s*(?:Text\(\s*)?"[^"]+"|>\s*\{\s*["'][^"']+["']\s*\}\s*<""",text):
        issue("VISIBLE_PROSE","Remove the visible string or help tooltip")
    for width in re.findall(r"""\b(?:strokeWidth|stroke-width)\s*=\s*["'{]([0-9.]+)""",text):
        stroke(width,issue)
    for block in re.split(r"(?m)^\[node\s+",text)[1:]:
        if re.search(r'\btype="(?:Button|TextureButton|CheckBox|LinkButton)"',block):
            count += 1
            if not re.search(r'(?m)^accessibility_name\s*=\s*"[^"\n]*[^\s"][^"\n]*"',block):
                issue("MISSING_LABEL","Name the Godot control")
            if re.search(r'(?m)^(?:tooltip_text|text)\s*=\s*"[^"]+"',block):
                issue("VISIBLE_PROSE","Remove Godot button text and tooltips")
    for key in re.findall(r"""tween_property\([^,\n]+,\s*["']([^"']+)["']""",text):
        if key.split(":")[0] in ("position","global_position","rotation","scale","offset"):
            issue("MOTION","Keep the interface still during a tween")
    for seconds in re.findall(r"""tween_property\([^\n]+,\s*(\d*\.?\d+)\s*\)""",text):
        if float(seconds)*1000 not in (0,TIMES["answer"],TIMES["settle"]):
            issue("TIMING","Use the kit response or settle time")
    for channels in re.findall(r"(?i)\b(?:Color|Color\.from_rgba8)\(\s*(?:red:\s*)?([\d.]+),\s*(?:green:\s*)?([\d.]+),\s*(?:blue:\s*)?([\d.]+)",text):
        if len(set(map(float,channels))) != 1:
            issue("COLOR_STATE","Use the shared neutral inks")
    for color in re.findall(r"""\b(?:color|backgroundColor|fill|stroke)\s*[:=]\s*["']([^"']+)["']""",text,re.I):
        if not color.startswith(("var(","url(")) and chromatic(color):
            issue("COLOR_STATE","Use a neutral UI value")
    if re.search(r"""\.accessibility(?:Label|_name)\s*[=(]\s*["']\s*["']""",text):
        issue("MISSING_LABEL","An accessible name cannot be empty")
    for value in re.findall(r"(?:\.color|\.background(?:Color)?|\.modulate|\.foreground(?:Style|Color)|\.fill|\.tint|\.stroke)\s*(?:=|\()\s*([^)\n;]+)",text):
        match = re.search(r"#[a-fA-F0-9]{3,8}\b|\b(red|blue|orange|green|yellow|purple|pink|teal|cyan|magenta|mint|indigo)\b",value,re.I)
        if match and chromatic(match[0]):
            issue("COLOR_STATE","State changes must use brightness")
    if re.search(r"\.(?:spring|bouncy|slide|bounce)\s*\(|TRANS_(?:BOUNCE|ELASTIC|BACK)|(?<![.\w])translate[XY]?\(",text):
        issue("MOTION","Sliding, spring and bounce are outside the UI grammar")
    for amount in re.findall(r"\b(?:duration|duration_ms|animationDuration)\s*[:=]\s*([0-9]+(?:\.[0-9]+)?|\.[0-9]+)",text):
        if float(amount) not in (0,TIMES["answer"]/1000,TIMES["settle"]/1000,TIMES["answer"],TIMES["settle"]):
            issue("TIMING",f"Unknown duration {amount}")
    for width in re.findall(r"\b(?:lineWidth|stroke_width|strokeWidth)\s*[:=]\s*([0-9]+(?:\.[0-9]+)?|\.[0-9]+)",text):
        stroke(width,issue)
    if re.search(r'\b(?:Text|Label|Button)\(\s*"[^"]+',text):
        issue("VISIBLE_PROSE","Literal label on a wordless control")
    return count


class Surface(HTMLParser):
    void = set("area base br col embed hr img input link meta param source track wbr".split())

    def __init__(self, report, general=False):
        super().__init__(convert_charrefs=True)
        self.report = report
        self.general = general
        self.unnamed = []
        self.labelled = set()
        self.stack = []
        self.controls = self.marks = self.wordless = 0
        self.labels = []
        self.scene_scripts = []
        self.reader_scripts = []
        self.scene_css = []
        self.packet = None
        self.resources = []
        self.wants = []
        self.named_ids = set()

    def issue(self, code, text):
        self.report(code, text + f" (line {self.getpos()[0]})")

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        parent = self.stack[-1] if self.stack else {}
        inside = parent.get("inside",False) or "data-poise-wordless" in a
        hidden = parent.get("hidden",False) or "hidden" in a
        head = parent.get("head",False) or tag=="head"
        name = (a.get("aria-label") or (a.get("alt") if tag=="img" else "") or "").strip()
        if a.get("id"):
            if name:
                self.named_ids.add(a["id"])
        if "data-poise-wordless" in a and not hidden:
            self.wordless += 1
        action = (tag in ("button","input","select","textarea","summary") or (tag=="a" and "href" in a)
                  or a.get("role") in ("button","slider","link","switch","checkbox","radio","menuitem","tab")
                  or "onclick" in a or a.get("tabindex")=="0")
        decorative = parent.get("decorative",False) or a.get("aria-hidden")=="true"
        if tag not in self.void:
            self.stack.append(dict(tag=tag,hidden=hidden,head=head,attrs=a,decorative=decorative,inside=inside,
                                   control=action or parent.get("control",False)))
        if tag=="link" and a.get("rel")=="stylesheet":
            self.resources.append(a.get("href",""))
        if tag=="script" and a.get("src"):
            self.resources.append(a["src"])
        if hidden or head or (self.scoped and not inside):
            return
        if self.general:
            if action and not name and not a.get("aria-labelledby") and a.get("type")!="hidden":
                if tag=="input" and a.get("type") in ("submit","reset","button") and a.get("value"):
                    return
                control = dict(tag=tag, ident=a.get("id"), line=self.getpos()[0], named=False)
                self.unnamed.append(control)
                if tag not in self.void:
                    self.stack[-1]["candidate"] = control
            if tag=="img" and name and not decorative:
                self.name_ancestors()
            return
        for key, value in attrs:
            if key.startswith("on") and value:
                check_script(value,self.issue)
        if action:
            self.controls += 1
            self.labels.append(name)
            ids = (a.get("aria-labelledby") or "").split()
            if decorative or (not name and not ids):
                self.issue("MISSING_LABEL",f"Unnamed {tag}")
            self.wants.extend(ids)
        if tag in ("svg","img"):
            self.marks += 1
            self.wants.extend((a.get("aria-labelledby") or "").split())
            if not (name or a.get("aria-labelledby") or (decorative and parent.get("control")) or
                    (decorative and "data-poise-hint" in parent.get("attrs",{}))):
                self.issue("MISSING_LABEL","Name the mark or its enclosing control")
            if tag=="svg" and (a.get("viewbox") or "").replace(","," ").split()!=["0","0","24","24"]:
                self.issue("GRID","Draw wordless marks on a 24 by 24 grid")
        if any((a.get(k) or "").strip() for k in ("title","placeholder")) or a.get("role")=="tooltip" or (
                tag=="input" and a.get("value")):
            self.issue("VISIBLE_PROSE","Remove the visible prompt or tooltip")
        for key in ("color","fill","stroke","bgcolor"):
            v=a.get(key)
            if v and not v.startswith(("var(","url(")) and chromatic(v):
                self.issue("COLOR_STATE",f"Unexpected {key} {v}")
        if a.get("stroke-width"):
            stroke(a["stroke-width"],self.issue)
        if any(a.get(key) not in (None,"round") for key in ("stroke-linecap","stroke-linejoin")):
            self.issue("STROKE","Use round caps and joins")
        if a.get("style"):
            check_css(a["style"],self.issue)
        if tag in ("animate","animatetransform","animatemotion"):
            self.issue("MOTION","Use the response, settle or waiting primitive")

    def handle_endtag(self,tag):
        for i in range(len(self.stack)-1,-1,-1):
            if self.stack[i]["tag"]==tag:
                del self.stack[i:]
                break

    def name_ancestors(self):
        for frame in self.stack:
            if frame["tag"]=="label" and frame["attrs"].get("for"):
                self.labelled.add(frame["attrs"]["for"])
            if "candidate" in frame:
                frame["candidate"]["named"] = True

    def handle_data(self,data):
        if not data.strip():
            return
        frame = self.stack[-1] if self.stack else {}
        tag = frame.get("tag")
        if self.general:
            if tag not in ("script","style") and not frame.get("hidden") and not frame.get("decorative"):
                self.name_ancestors()
            return
        scene = "data-poise-scene" in frame.get("attrs",{})
        if tag=="style":
            self.resources.extend(CSS_IMPORT.findall(data))
            if scene:
                self.scene_css.append(data)
            if scene or not frame.get("head") or not self.bound:
                check_css(data,self.issue)
            else:
                for selector,body in re.findall(r"([^{}]+)\{([^{}]+)\}",data):
                    if re.search(r"poise-(?:wordless|opening|index|tile|hint)|^\s*(html|body|button|svg|\*)\s*$",selector):
                        check_css(selector+"{"+body+"}",self.issue)
            return
        if tag=="script":
            if scene:
                self.scene_scripts.append(data)
            if self.bound and not scene:
                self.reader_scripts.append(data)
            else:
                self.resources.extend(JS_IMPORT.findall(data))
                self.controls += check_script(data,self.issue)
            if "const PACKET = " in data:
                self.packet = json.JSONDecoder().raw_decode(data.split("const PACKET = ",1)[1])[0]
            return
        for item in self.stack:
            if item["attrs"].get("id"):
                self.named_ids.add(item["attrs"]["id"])
        if self.scoped and not frame.get("inside"):
            return
        if not frame.get("head") and not frame.get("hidden") and tag!="noscript":
            self.issue("VISIBLE_PROSE", f"Visible text {data.strip()[:55]!r}")

    def inspect(self,source):
        self.bound = bool(re.search(r"<(?:script|style)\b[^>]*\bdata-poise-scene\b",source, re.I))
        self.scoped = not self.bound and bool(re.search(r"<[^<>]*\bdata-poise-wordless\b",source))
        if self.general:
            self.scoped = False
        self.feed(source)
        self.close()
        if self.general:
            for control in self.unnamed:
                if not control["named"] and control["ident"] not in self.labelled:
                    self.issue("MISSING_LABEL",f"Unnamed {control['tag']} at line {control['line']}")
            return
        if self.wants and not set(self.wants)<=self.named_ids:
            self.issue("MISSING_LABEL","An accessible name points to a missing element")
        if self.scoped and not self.wordless:
            self.issue("EMPTY_SURFACE","The declared scene is hidden")
        if self.bound:
            expected = load("kits/web/src/system.json")
            # The reader's illustration library and chapter code serve the written
            # book. A new script can also affect the opening, wherever it appears.
            reader = re.findall(r"<script>(.*?)</script>", get("book/index.html").decode(), flags=re.S)
            if len(self.reader_scripts) != 2 or self.reader_scripts != reader:
                self.issue("SCENE_DRIFT","Unexpected code outside the wordless scene")
                for script in self.reader_scripts:
                    if script not in reader:
                        check_script(script,self.issue)
                        self.resources.extend(JS_IMPORT.findall(script))
            if self.wordless!=1 or self.controls!=2 or self.marks!=2:
                self.issue("OPENING","Expected one tile and a permanent book button")
            if self.labels!=[SPEC["opening"][0]["label"],SPEC["access"]["skip"]]:
                self.issue("MISSING_LABEL","Opening names differ from the published actions")
            for file,actual in (("orientation.js",self.scene_scripts),("orientation.css",self.scene_css)):
                canonical = get("kits/web/src/"+file).decode().replace("export function ","function ")
                if actual!=[canonical]:
                    self.issue("SCENE_DRIFT",f"Embedded {file} differs from the checked runtime")
            for key in (SPEC["opening"][0]["mark"], "index"):
                if expected["art"][key] not in source.split('<div id="poise-reading"',1)[0]:
                    self.issue("GEOMETRY_DRIFT",f"First-frame mark {key} differs from the kit")
            if not self.packet or self.packet.get("system")!=expected:
                self.issue("STATE_DRIFT","The live data, labels or drawings differ from the kit")
            if get("kits/web/src/tokens.css").decode() not in source:
                self.issue("TOKEN_DRIFT","The embedded token table differs from the release")
            if not re.search(r'<[^>]+id="poise-reading"[^>]*\bhidden\b[^>]*\binert\b',source):
                self.issue("VISIBLE_PROSE","Reading content must remain hidden and inert on entry")
        if not self.marks and not self.controls:
            self.issue("EMPTY_SURFACE","No wordless mark or control was found")


def check_manifest(data, issue):
    """A portable state inventory for controls built outside the browser."""
    if data.get("version") != SPEC["version"]:
        issue("VERSION","Use the same Poise version as the installed kit")
    if data.get("visible_ui_strings") != []:
        issue("VISIBLE_PROSE","Declare a wordless scene with no visible strings")
    if data.get("reduce_motion_fallback") is not True:
        issue("REDUCE_MOTION","Provide a still equivalent")
    controls = data.get("controls",[])
    if not isinstance(controls,list):
        raise ValueError("Controls must be a list")
    def named(value):
        return isinstance(value,str) and bool(value.strip())
    if not controls:
        issue("EMPTY_SURFACE","Declare the controls under review")
    for control in controls:
        if not named(control.get("accessible_name")) or not named(control.get("role")):
            issue("MISSING_LABEL","Provide an action name and role")
        if control.get("icon") not in SPEC["marks"]:
            issue("MARK","Use a registered mark")
        if type(control.get("stroke")) not in (float,int) or control.get("stroke") not in WEIGHTS:
            issue("STROKE","Declare a numeric 1.5 or 1 unit stroke")
        if control.get("state_channel")!="brightness":
            issue("COLOR_STATE","State uses brightness")
        if control.get("motion") not in ("still","answer","settle","breath"):
            issue("MOTION","Use a named motion primitive")
        if type(control.get("duration_ms")) not in (float,int) or control.get("duration_ms")!=TIMES.get(control.get("motion"),0):
            issue("TIMING","Duration differs from the named motion")
        if "waiting" in control and type(control["waiting"]) is not bool:
            issue("LOOP_OWNER","The waiting flag must be boolean")
        if control.get("motion")=="breath" and control.get("waiting") is not True:
            issue("LOOP_OWNER","Only waiting may breathe")
    if sum(c.get("motion")=="breath" for c in controls)>1:
        issue("LOOP_OWNER","Only one waiting question may breathe")
    if not isinstance(data.get("transitions"),list) or (not data.get("transitions") and any(
            control.get("motion") != "still" for control in controls)):
        issue("MISSING_LABEL","Declare state announcements for every interactive surface")
    for state in data.get("transitions",[]):
        if not named(state.get("announcement")):
            issue("MISSING_LABEL","Provide an announcement for the state change")
    return len(controls)


SKIP_DIRS = frozenset({
    ".git", ".hg", ".svn", ".build", ".swiftpm", ".godot", "node_modules", "target",
    ".qa", ".venv", "venv", "DerivedData", "Pods", "vendor", "third_party",
    "MathJax", "Archive", "archive", "dist", "build", "releases", ".next",
    ".nuxt", "__tests__", "__mocks__", "fixtures", "playwright", "e2e",
})
VENDOR_FILE_RE = re.compile(r"(?:\.min\.(?:js|css)$|^tex-mml-chtml\.js$|^mathjax)", re.I)
WORDLESS_MARKER_RE = re.compile(
    r"\b(?:data-poise-wordless|data-poise-scene|PoiseOrientation|PoiseTileStyle|PoiseTile)\b",
)


def _is_skipped_path(rel: Path) -> bool:
    parts = rel.parts
    if any(p in SKIP_DIRS or p.startswith(".") and p not in (".",) for p in parts[:-1]):
        return True
    if any(p.lower().startswith(("archive", "final-submission", "new-build-")) for p in parts[:-1]):
        return True
    return bool(VENDOR_FILE_RE.search(rel.name))


def audit(path, app_scope=False, excludes=None, scoped=False, platform=None):
    root=path if path.is_dir() else path.parent
    patterns=load_ignore_patterns(root, excludes)
    issues=[]
    counts=dict(files=0,controls=0,marks=0,managed=0)
    def report(rule,message,source):
        issues.append(dict(rule_id=rule,message=message,path=str(source)))
    managed=set()
    if path.is_symlink():
        raise ValueError("Choose a local input, not a symbolic link")
    if path.is_dir() and ((root/LOCK).exists() or (root/LOCK).is_symlink()):
        counts["managed"]=inspect_lock(root,SPEC,report)
        managed=set(json.loads((root/LOCK).read_text())["files"])
    extensions={".html",".htm",".svg",".css",".swift",".rs",".gd",".tscn",".js",".mjs",".ts",".tsx",".jsx"}
    if path.is_file():
        candidates=[path]
    elif path.is_dir():
        if (root/"index.html").is_file() and not (root/"index.html").is_symlink() and "data-poise-scene" in (root/"index.html").read_text():
            candidates=[root/"index.html"]
        else:
            candidates=[]
            for dirpath, dirnames, filenames in os.walk(root):
                base_dir=Path(dirpath)
                kept=[]
                for d in sorted(dirnames):
                    if d in SKIP_DIRS or d.startswith(".") or d.lower().startswith(("archive","final-submission","new-build-")):
                        continue
                    rel_dir=(base_dir/d).relative_to(root).as_posix()
                    if is_ignored(rel_dir, d, patterns):
                        continue
                    kept.append(d)
                dirnames[:]=kept
                for fname in sorted(filenames):
                    f=base_dir/fname
                    if f.suffix not in extensions and fname!="poise.ui.json":
                        continue
                    rel=f.relative_to(root)
                    rel_posix=rel.as_posix()
                    if rel_posix in managed or _is_skipped_path(rel) or is_ignored(rel_posix, fname, patterns):
                        continue
                    candidates.append(f)
    else:
        raise ValueError(f"Missing input {path}")
    visited=set()
    for file in candidates:
        if file.resolve() in visited:
            continue
        visited.add(file.resolve())
        name=file.relative_to(root)
        if file.is_symlink() or not file.resolve().is_relative_to(root.resolve()):
            report("UNSAFE_PATH","Audit only local sources",name)
            continue
        counts["files"]+=1
        text=file.read_text(encoding="utf-8", errors="ignore")
        is_wordless_file = (file.name == "poise.ui.json") or bool(WORDLESS_MARKER_RE.search(text))
        if app_scope and not is_wordless_file:
            # Outside declared wordless surfaces, only flag non-Poise motion grammar violations.
            def app_issue(code, message):
                if code in ("MOTION", "LOOP_OWNER"):
                    report(code, message, name)
            if file.suffix in extensions and file.suffix not in (".html", ".htm", ".svg", ".css"):
                check_script(text, app_issue)
            continue
        def issue(code,message):
            report(code,message,name)
        resources=[]
        if file.suffix in (".html",".htm",".svg"):
            doc=Surface(issue)
            doc.inspect(text)
            counts["controls"]+=doc.controls
            counts["marks"]+=doc.marks
            if doc.bound:
                counts["transition_labels"]=len(SPEC["opening"])
                counts["kit_labels"]=len(SPEC["marks"])
            resources=doc.resources
        elif file.suffix==".css":
            check_css(text, issue)
            resources=CSS_IMPORT.findall(text)
        elif file.suffix==".json":
            counts["controls"]+=check_manifest(json.loads(text),issue)
        elif file.suffix==".swift" and platform:
            from .application import swift
            for row in swift(file,platform,True):
                issues.append(dict(row,path=str(name)))
        elif file.suffix in extensions:
            counts["controls"] += check_script(text,issue)
            if file.suffix in (".js",".mjs",".ts",".tsx",".jsx"):
                resources=JS_IMPORT.findall(text)
        else:
            issue("UNSUPPORTED","Choose a supported source or a Poise declaration")
        if scoped:
            continue
        for ref in resources:
            local=re.split(r"[?#]",ref,maxsplit=1)[0]
            linked=file.parent / local
            if (not local or Path(local).is_absolute() or linked.is_symlink()
                    or not linked.resolve().is_relative_to(root.resolve()) or not linked.is_file()):
                issue("MISSING_RESOURCE",f"Cannot inspect {ref}")
                continue
            relative=linked.resolve().relative_to(root.resolve())
            if relative.as_posix() not in managed:
                candidates.append(root / relative)
    if not counts["files"] and not counts["managed"]:
        report("EMPTY_SURFACE","No UI to inspect",path)
    return {"status":"fail" if issues else "pass","checks":counts,"violation_count":len(issues),"violations":issues}

"""Selection and safe layout of the studio's own writings for the local reader."""
from pathlib import Path
import re

HUB = Path(__file__).resolve().parent.parent
STUDY = 'research/research/'
NOTES = 'research/notes/'
CALM = NOTES + 'Calm computing for games and tools/'
PIXEL = NOTES + 'Wordless onboarding and pixel fidelity/'
SYSTEM = 'research/system/'
FORM = SYSTEM + 'composition-study/'

# Short names are stable bookmarks. Each entry owns a single source, never a
# web mirror. Operational handoffs, account information and private URLs stay out.
GROUPS = {
    'Studio rules': [
        ('unified','UNIFIED_SPEC','The unified specification','The shared standard for games and tools. It sets the scope of the older studies.'),
        ('kit','spec/SPEC','The line kit','The production vocabulary behind the drawing studies. Read the unified order for the picture goal and gesture.'),
        ('floor','baseline/BASELINE','The original baseline','Forty-five rules for the hand, the image and the first minute. Later decisions refine the two planes.'),
        ('quiet','baseline/CALM','The calm rules','How much interruption an event deserves, from the games to the utility.'),
        ('orientation','baseline/ORIENTATION','Orientation','Place, role, goal, gesture and return. Earlier title proposals precede the direct-launch decision.'),
        ('atmosphere','baseline/ATMOSPHERE','A living background','Weather, materials and foliage that leave the active object alone.'),
        ('light','baseline/SOUND-AND-LIGHT','A light with a sound','Procedural phrases and deliberate rests. Let the action have the foreground.'),
        ('look','baseline/ROUND4','The fourth visual study','Earlier experiments in contours, sound, palette and texture. Use the unified specification for current pixel rules.'),
        ('early-apps','baseline/APP-PLANS','Five early proposals','See where the first app plans began. Compare with the six current plans.'),
    ],
    'Dated research': [
        ('calm-copy',STUDY+'2026-12-15-calm-ui-writing-and-wellbeing','Writing calm controls','Plain names, accurate outcomes and recovery without blame.'),
        ('settings-budget',STUDY+'2026-12-15-information-and-settings-complexity','How many choices fit?','Settings budgets, defaults and progressive disclosure.'),
        ('first-visit',STUDY+'2026-12-15-orientation-and-in-app-support','The first visit','Practice, discoverability and support alongside the work.'),
        ('child',STUDY+'2026-12-12-what-the-child-already-knows','What the child already knows','The full interdisciplinary investigation, with the age bands, sample limits, game comparisons and nine reference systems.'),
        ('miss',STUDY+'2026-12-11-child-motor-platformers-icons','When the child reaches and misses','The first motor, platformer and icon pass. The later investigation revisits these sources.'),
        ('gaps',STUDY+'2026-12-11-stage4-gap-closure','Six gaps in the first pass','Dragging, object clarity, spatial relations, perceptual grouping, assembly and age. Read the later ledger qualifications alongside this pass.'),
        ('relation',STUDY+'2026-11-17-relation-and-consequence','A relation needs an exact consequence','Two arrows may share a destination. Look back at the source.'),
        ('scope',STUDY+'2026-11-16-scope-boundaries','Which objects are affected?','Move the report and invoice while the call stays behind.'),
        ('meaning',STUDY+'2026-11-15-search-and-meaning','Finding and understanding','Locate Retry, then ask what will be kept and what will be repeated.'),
        ('save',STUDY+'2026-11-14-save-state','When an action finishes before its save','Why an accepted move and a retained arrangement demand separate evidence.'),
    ],
    'Reports': [
        ('teaching','research/reports/Wordless onboarding and pixel fidelity','Teach one thing, draw every pixel','The long report on play, perception, drawing and rendering. The unified spec refines its early treatment of overlays.'),
        ('fog','research/reports/Calm computing for games and tools','Keep the fog moving, keep attention free','From ambient information to quiet exits, ownership and deliberate silence.'),
    ],
    'Field notes': [
        ('mind',PIXEL+'child_cognition','Attention and memory at ten','The earlier child-development reading. Compare the dated pass for more specific ages and motor tasks.'),
        ('teaching-play',PIXEL+'game_onboarding','Teaching play without a speech','How the shape of the room can organize an encounter.'),
        ('puzzle',PIXEL+'puzzle_logic_onboarding','Puzzle and logic openings','Which rule to release first and how to let a player try it.'),
        ('story',PIXEL+'story_game_onboarding','Adventure and narrative openings','What a character wants and what the player can touch.'),
        ('controls',PIXEL+'wordless_ui_onboarding','First contact on touch and desktop','From object controls to recoverable practice on the device.'),
        ('pixels',PIXEL+'pixel_art_craft','The hand in a pixel','Material ramps, contour clusters, corners and the marks of a careless resize.'),
        ('pipeline',PIXEL+'pixel_pipelines','A code-drawn world','Keep camera, labels, palette and animation on a consistent grid.'),
        ('entry',NOTES+'Orientation onboarding screens/notes','The opening scene','Titles, orientation, optional help, the returning player and the utility’s empty state.'),
        ('ambient',CALM+'calm_foundations','The edge of attention','The distinction between peripheral information and a demand for action.'),
        ('rest',CALM+'calm_games','The shape of a rest','Agency, stakes, an authored ending and the invitation to leave.'),
        ('tools',CALM+'calm_tools','A quiet utility','Safety in the structure of an operation, including local files and recovery.'),
    ],
    'Interaction studies': [
        ('grammar',SYSTEM+'v0.1.0/CONTRACT','Action and consequence','The early grammar and proposed pilot. Its numeric thresholds are studio hypotheses.'),
        ('cards',SYSTEM+'v0.1.0/CARD_SYSTEM','Cards for a world','Object identity, routes, choices and the constraints on variety.'),
        ('adoption',SYSTEM+'v0.1.0/MINIMUM_ADOPTION_CONTRACT','The first complete loop','What a real game has to express before it can claim the interaction.'),
        ('actual',SYSTEM+'reference/CONTRACT','Pegwell and Dimloom','The original puzzle reference. Separate gesture equivalence from comprehension.'),
        ('binding',SYSTEM+'reference/SOURCE_BINDING','Where the puzzle fixtures came from','What the reference actually shares with the games.'),
        ('viewport',SYSTEM+'v0.1.1/AMENDMENT','The usable viewport','The rule changes prompted by the strategy game pilot.'),
        ('pilot',SYSTEM+'v0.1.1/PILOT_RECORD','Infini-Wizard pilot','What was visible, what the fixture could do and what the screenshots could never settle.'),
        ('acceptance',SYSTEM+'v0.1.1/ADOPTION_CHECKLIST','What to inspect in a build','Fit, maps, proposals, cost, evidence and transfer to other products.'),
        ('retention',SYSTEM+'v0.1.2/AMENDMENT','Action and retention','Keep revision identity, recoverability and exact explanations together.'),
        ('handoff',SYSTEM+'v0.1.2/ADOPTION_HANDOFF','Where a save belongs','Keep the storage boundary honest when moving between a utility and a game.'),
        ('composition',FORM+'BRIEF','The compact composition study','Three competing constructions and seven ways to draw a relation.'),
        ('precedent',FORM+'SOURCES','The design precedents','Pentagram, Vignelli and the discipline of combining symbols.'),
        ('matrix',FORM+'ACTION_MATRIX','The 24 collisions','A finite challenge set for games and productivity tools.'),
        ('comparison',FORM+'VALIDATION','What could disprove the proposal?','Proposed comparisons between objects, signs and expanded consequences.'),
        ('critique',FORM+'pixel-review/REVIEW','When the drawings failed','The visual review of the early composition study.'),
        ('park',FORM+'retention-candidate/ADOPTION_DELTA','Connected and parked','A pending carrier and a retry seat for the current snapshot.'),
        ('detent','research/transfer/2026-11-09-cloud/SOURCE_NOTE-NASA-STD-3001','A physical stop','The underlying crew-interface guidance and the limits of applying it to digital steps.'),
    ],
    'Playbooks': [
        ('puzzles','plans/playbook-puzzle-games','Tactile puzzles','Pegwell, Dimloom and Wiretinker. One relation, then a variation.'),
        ('journeys','plans/playbook-cozy-rpgs','Illustrated journeys','Reedpost and Wellroads. A want, a landmark and a free return.'),
        ('devices','plans/playbook-information-instruments','Information instruments','Limits, steps and precise values.'),
        ('utilities','plans/playbook-macos-utilities','Mac utilities','A safe example, an intact original and a confirmed copy.'),
    ],
    'App plans': [(key.lower(), 'plans/apps/'+key.lower(), key, text) for key, text in [
        ('Pegwell','A three-hole fragment and its first jump.'),
        ('Dimloom','What can change with the lens under the finger?'),
        ('Wiretinker','From a closed circuit to a missing connection.'),
        ('Reedpost','Carry a seal across a recognizable inlet.'),
        ('Wellroads','A small trial before a consequential change.'),
        ('Veilmote','Draw on a sample and check the separate output.')]],
    'Method and limits': [
        ('map','research/research/FIRST-PASS-MATRIX','The first evidence map','The earlier cross-disciplinary questions and their limits.'),
        ('limits','research/research/EXCLUSIONS','Exclusions and countercases','What was set aside, and why a plausible example can fail.'),
    ]
}


def docs():
    for category, entries in GROUPS.items():
        for key, name, title, note in entries:
            yield category, key, name + '.md', title, note


def readings():
    result = {}
    for group, key, path, name, hint in docs():
        original = (HUB / path).read_text('utf-8')
        assert key not in result
        assert not re.search('/Volumes/|/Users/|/private/tmp/|linear[.]app/', original)
        # A shareable studio copy omits private thread routing and machine hints.
        excerpt = re.sub(r'(?m)^Owner: Infini-Wizard thread [^\n]*\n', '', original)
        excerpt = excerpt.replace(' `~/.claude/skills/pixel-art-craft/SKILL.md`', '')
        assert not re.search(r'(?:thread \x60[\da-f-]{36}|~/[.])', excerpt)
        result[key] = {
            'group': group, 'path': path, 'title': name, 'hint': hint,
            'date': Path(path).name[:10] if group == 'Dated research' else '',
            'text': excerpt.strip(), 'words': len(excerpt.split()), 'edited': excerpt != original,
        }
    # Flag new editorial material for selection. Do not silently lose a study.
    include = {item['path'] for item in result.values()}
    for pattern in ['research/notes/**/*.md', 'research/reports/*.md',
                    'research/research/20*.md', 'plans/**/*.md']:
        for file in HUB.glob(pattern):
            assert file.relative_to(HUB).as_posix() in include, file
    return result

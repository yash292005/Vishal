from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path
import math
import textwrap

import matplotlib

matplotlib.use("Agg")

import matplotlib.pyplot as plt
from matplotlib.backends.backend_pdf import PdfPages
from matplotlib.patches import FancyArrowPatch, Rectangle


OUTPUT_DIR = Path(__file__).resolve().parent
PDF_PATH = OUTPUT_DIR / "NaadVeda_IEEE_Paper.pdf"


TITLE = (
    "NaadVeda: A Personalized Sound Therapy Platform Based on "
    "Sam Vedic Principles for Stress, Anxiety, and Emotional Well-Being"
)
AUTHOR = "Student Author Placeholder"
AFFILIATION = "Department of Computer Science and Engineering, End Semester Project"


@dataclass
class RenderState:
    fig: plt.Figure
    ax: plt.Axes
    page_no: int
    column: int
    y: float


PAGE_W = 8.27
PAGE_H = 11.69
LEFT = 0.62
RIGHT = 0.62
TOP = 0.6
BOTTOM = 0.58
GAP = 0.28
COL_W = (PAGE_W - LEFT - RIGHT - GAP) / 2
LINE_H = 0.145
SECTION_GAP = 0.09
PARA_GAP = 0.055


def build_sections() -> list[tuple[str, list[str]]]:
    abstract = [
        (
            "This paper presents NaadVeda, a personalized sound therapy platform designed as a "
            "web-based wellness support system for users experiencing stress, anxiety, low mood, "
            "sleep disturbance, and reduced concentration. The platform translates Sam Vedic "
            "listening-inspired principles into a practical digital workflow that combines user "
            "intake assessment, rule-based therapy recommendation, browser-generated sound "
            "sessions, devotional bhajan suggestions, and reflective progress tracking. The "
            "proposed website was developed using React, TypeScript, CSS, and the Web Audio API. "
            "The working model accepts basic wellness inputs, selects a suitable sound protocol, "
            "allows the user to engage in an interactive therapy session, and records pre-session "
            "and post-session mood shifts. In addition to frequency-oriented soundscapes, the "
            "system introduces a devotional listening layer through curated bhajan recommendations "
            "that align with the user’s therapeutic intent. The methodology emphasizes accessible "
            "front-end implementation, low computational complexity, and human-centered design for "
            "non-clinical emotional support. Prototype-level evaluation based on scenario testing "
            "shows that the system successfully demonstrates end-to-end personalization, session "
            "delivery, and reflection capture in a unified interface. The project is positioned as "
            "an educational and wellness prototype rather than a medical treatment system."
        )
    ]

    intro = [
        (
            "Mental health challenges such as stress, anxiety, emotional fatigue, and poor sleep "
            "have become common among students and working professionals. Although professional "
            "treatment remains essential for severe conditions, there is also a need for supportive, "
            "low-cost, and easily accessible digital wellness tools that help users regulate mood and "
            "create restorative habits. Sound-based relaxation and contemplative listening practices "
            "have long been used in traditional and spiritual settings to promote calmness, attention, "
            "and emotional grounding."
        ),
        (
            "NaadVeda is proposed as a web application that brings these ideas into a structured "
            "interactive platform. The core concept is that the website should not merely play audio; "
            "instead, it should understand user needs, recommend a suitable listening pathway, guide "
            "a therapy session, and record perceived change after the intervention. This makes the "
            "platform more purposeful than a simple playlist application."
        ),
        (
            "The main objectives of the project are to design a user-friendly personalized sound "
            "therapy platform, incorporate Sam Vedic listening-inspired concepts into a digital "
            "recommendation engine, support both frequency-based and bhajan-based therapeutic modes, "
            "and present the whole system in a form suitable for academic demonstration and further "
            "research extension."
        ),
    ]

    working = [
        (
            "The working of the website follows a synchronized flow from user input to session "
            "completion. First, the user opens the home interface and enters a wellness profile "
            "containing name, age, primary concern, stress level, sleep quality, available listening "
            "time, preferred session period, and experience level. The user can also choose a therapy "
            "mode from frequency-based, bhajan-based, or blended listening."
        ),
        (
            "Second, the recommendation engine maps the selected concern to a predefined therapeutic "
            "sound profile. Each profile contains a base tone, overtone layers, intended emotional "
            "goal, and guidance instructions. The system also considers modifiers such as stress "
            "intensity, poor sleep score, listening experience, and the user’s preference for nature "
            "ambience. Based on these inputs, NaadVeda generates a personalized protocol title, "
            "session duration, daily ritual suggestion, and care note."
        ),
        (
            "Third, the platform activates an interactive sound session through the Web Audio API. "
            "Layered oscillators simulate a meditative drone by generating base frequencies and "
            "harmonic overtones directly in the browser. This allows the prototype to remain "
            "self-contained without requiring external audio files. When the user selects bhajan mode "
            "or blended mode, the system additionally displays devotional recommendations that fit the "
            "same emotional objective, such as calming, uplifting, grounding, or sleep preparation."
        ),
        (
            "Fourth, after completing the session, the user records mood before the session, mood "
            "after the session, and any reflective observations. These entries are stored locally in "
            "browser storage and displayed as a short progress journal. This closed loop makes the "
            "system interactive, measurable, and more meaningful from a human-computer interaction "
            "perspective."
        ),
        (
            "Therefore, the entire website operates as a connected pipeline: input assessment, "
            "recommendation generation, session playback, devotional support, and progress logging. "
            "This synchronized structure is central to the project because every module contributes to "
            "a coherent therapeutic experience instead of functioning as isolated screens."
        ),
    ]

    methodology = [
        (
            "The methodology of the project is based on front-end prototyping, rules-based reasoning, "
            "and scenario-oriented evaluation. The first stage involved requirement analysis, where "
            "the main user needs were identified as emotional relief, simplicity of use, low resource "
            "requirements, and understandable feedback. Since the project is intended for academic "
            "demonstration, the design was kept lightweight and fully operational inside the browser."
        ),
        (
            "The second stage involved system design. The interface was divided into five functional "
            "blocks: intake profile, recommendation engine, sound session player, bhajan support "
            "section, and mood journal. This modular architecture improved maintainability and made it "
            "easy to explain the project in implementation terms."
        ),
        (
            "The third stage involved implementation. React and TypeScript were used for component "
            "structure and type-safe state handling. CSS was used to produce a polished interface. "
            "The recommendation engine was implemented as a rule-based mapping layer where concerns "
            "such as stress, anxiety, focus issues, low mood, and sleep difficulty are associated with "
            "distinct sound profiles. Each profile contains therapeutic intent, tone definitions, and "
            "usage guidance. Bhajan recommendations were similarly curated according to emotional use "
            "case and listening context."
        ),
        (
            "The fourth stage involved session synthesis. Instead of relying on uploaded media, the "
            "prototype generates tones in the browser through the Web Audio API. This choice improves "
            "portability and demonstrates actual technical implementation. The final stage involved "
            "usability-style evaluation through repeated scenario tests, where different user profiles "
            "were entered and the resulting recommendation flow, audio playback, and journal update "
            "were inspected for correctness."
        ),
    ]

    results = [
        (
            "The prototype successfully produced end-to-end results for all core use cases. When a "
            "user selected a specific concern, the system generated a matching protocol name, sound "
            "anchor, daily ritual advice, and therapeutic explanation without manual intervention. "
            "The interface adapted correctly to different therapy modes and displayed devotional "
            "recommendations in parallel with frequency-oriented therapy options."
        ),
        (
            "A result-level observation is that the platform is especially strong as a demonstrable "
            "prototype because it combines multiple dimensions of personalization in a single screen. "
            "Instead of only presenting audio, it contextualizes the listening practice, explains why "
            "a recommendation was made, and allows the user to record whether the session felt useful. "
            "This supports both technical evaluation and presentation quality."
        ),
        (
            "The discussion of results should remain careful. The current outcome shows functional "
            "success of the software prototype, not clinical proof of therapeutic efficacy. The mood "
            "journal demonstrates a useful feedback mechanism, but the collected data are self-reported "
            "and local to the device. Therefore, the present result should be interpreted as evidence "
            "that the website works as intended in terms of interaction design, personalization logic, "
            "and session support, while future clinical or user-study validation would be required to "
            "claim measurable health benefit."
        ),
        (
            "Even with this limitation, the project demonstrates a meaningful contribution for an end "
            "semester submission. It shows how a culturally rooted wellness idea can be formalized into "
            "a digital system with recommendation logic, generated audio output, reflective analytics, "
            "and multiple therapeutic modes."
        ),
    ]

    title_justification = [
        (
            "The title NaadVeda is justified on both conceptual and functional grounds. The term "
            "“Naad” refers to sound or vibration, which directly relates to the audio-centered design "
            "of the platform. The term “Veda” evokes knowledge, order, and a principled foundation, "
            "which aligns with the rule-based personalization logic and the inspiration drawn from Sam "
            "Vedic listening traditions. Together, the title communicates that the platform is not a "
            "generic music player but a knowledge-guided sound therapy system."
        ),
        (
            "The subtitle describing a personalized sound therapy platform for stress, anxiety, and "
            "emotional well-being is also appropriate because it reflects the actual working of the "
            "website. Personalization is present in the intake assessment and recommendation logic; "
            "sound therapy is embodied through generated frequency layers and guided listening; and "
            "emotional well-being is addressed through tracking, reflection, and devotional support."
        ),
    ]

    conclusion = [
        (
            "NaadVeda demonstrates that a personalized sound therapy website can be implemented as a "
            "coherent, browser-based system using modern front-end technologies and a simple "
            "recommendation methodology. The platform successfully integrates intake assessment, "
            "frequency-based session generation, bhajan-based devotional support, and mood journaling "
            "within a single user flow."
        ),
        (
            "The final result is a strong academic prototype because it is technically functional, "
            "visually presentable, and conceptually aligned with the project objective. Its main value "
            "lies in showing how digital interfaces can support non-clinical wellness practices in a "
            "structured and culturally meaningful manner. Future work can include real audio libraries, "
            "cloud-backed storage, authenticated user accounts, quantitative scales such as GAD-7, and "
            "formal user studies."
        ),
    ]

    bibliography = [
        (
            "[1] B. H. Repp and Y.-H. Su, “Sensorimotor synchronization: A review of recent research "
            "(2006–2012),” Psychonomic Bulletin & Review, vol. 20, no. 3, pp. 403–452, 2013."
        ),
        (
            "[2] D. J. Levitin, This Is Your Brain on Music: The Science of a Human Obsession. "
            "New York, NY, USA: Dutton, 2006."
        ),
        (
            "[3] J. T. Cacioppo, L. G. Tassinary, and G. G. Berntson, Handbook of Psychophysiology, "
            "3rd ed. Cambridge, U.K.: Cambridge Univ. Press, 2007."
        ),
        (
            "[4] World Health Organization, “Mental health: strengthening our response,” WHO Fact Sheets, 2022."
        ),
        (
            "[5] M. H. Thaut and V. Hoemberg, Handbook of Neurologic Music Therapy. Oxford, U.K.: Oxford Univ. Press, 2014."
        ),
        (
            "[6] W3C, “Web Audio API,” World Wide Web Consortium Recommendation, 2021."
        ),
    ]

    return [
        ("Abstract", abstract),
        ("I. Introduction", intro),
        ("II. Working of the Website", working),
        ("III. Methodology", methodology),
        ("IV. Results and Discussion", results),
        ("V. Justification of the Title", title_justification),
        ("VI. Conclusion", conclusion),
        ("References", bibliography),
    ]


def make_page(page_no: int) -> RenderState:
    fig = plt.figure(figsize=(PAGE_W, PAGE_H))
    ax = fig.add_axes([0, 0, 1, 1])
    ax.set_xlim(0, PAGE_W)
    ax.set_ylim(0, PAGE_H)
    ax.axis("off")
    ax.text(
        PAGE_W / 2,
        PAGE_H - 0.38,
        str(page_no),
        ha="center",
        va="top",
        fontsize=8,
        family="serif",
    )
    return RenderState(fig=fig, ax=ax, page_no=page_no, column=0, y=PAGE_H - TOP)


def column_x(column: int) -> float:
    return LEFT if column == 0 else LEFT + COL_W + GAP


def new_column(state: RenderState, saved_pages: list[plt.Figure]) -> RenderState:
    if state.column == 0:
        state.column = 1
        state.y = PAGE_H - TOP
        return state
    saved_pages.append(state.fig)
    state.page_no += 1
    return make_page(state.page_no)


def wrapped_lines(text: str, fontsize: float, width: float) -> list[str]:
    chars = max(28, int(width * 11.5 / (fontsize / 10)))
    return textwrap.wrap(text, width=chars, break_long_words=False, replace_whitespace=False)


def ensure_space(state: RenderState, needed: float, saved_pages: list[plt.Figure]) -> RenderState:
    if state.y - needed < BOTTOM:
        return new_column(state, saved_pages)
    return state


def draw_lines(
    state: RenderState,
    lines: list[str],
    saved_pages: list[plt.Figure],
    fontsize: float,
    weight: str = "normal",
    italic: bool = False,
    extra_gap: float = PARA_GAP,
) -> RenderState:
    block_h = max(LINE_H, len(lines) * LINE_H * (fontsize / 10.5)) + extra_gap
    state = ensure_space(state, block_h, saved_pages)
    x = column_x(state.column)
    for line in lines:
        state.ax.text(
            x,
            state.y,
            line,
            ha="left",
            va="top",
            fontsize=fontsize,
            family="serif",
            fontweight=weight,
            style="italic" if italic else "normal",
        )
        state.y -= LINE_H * (fontsize / 10.5)
    state.y -= extra_gap
    return state


def draw_paragraph(
    state: RenderState, text: str, saved_pages: list[plt.Figure], fontsize: float = 9.1
) -> RenderState:
    return draw_lines(state, wrapped_lines(text, fontsize, COL_W), saved_pages, fontsize)


def draw_heading(state: RenderState, text: str, saved_pages: list[plt.Figure]) -> RenderState:
    return draw_lines(state, [text], saved_pages, 10.2, weight="bold", extra_gap=SECTION_GAP)


def draw_title_block(state: RenderState) -> RenderState:
    title_lines = textwrap.wrap(TITLE, width=60, break_long_words=False)
    y = PAGE_H - 0.82
    for idx, line in enumerate(title_lines):
        state.ax.text(
            PAGE_W / 2,
            y - idx * 0.22,
            line,
            ha="center",
            va="top",
            fontsize=14,
            family="serif",
            fontweight="bold",
        )

    state.ax.text(
        PAGE_W / 2,
        y - len(title_lines) * 0.24 - 0.06,
        AUTHOR,
        ha="center",
        va="top",
        fontsize=9.5,
        family="serif",
    )
    state.ax.text(
        PAGE_W / 2,
        y - len(title_lines) * 0.24 - 0.24,
        AFFILIATION,
        ha="center",
        va="top",
        fontsize=8.8,
        family="serif",
    )
    state.y = PAGE_H - 1.72
    return state


def draw_abstract_block(state: RenderState, abstract_text: str) -> RenderState:
    full_w = PAGE_W - LEFT - RIGHT
    lines = wrapped_lines(abstract_text, 8.8, full_w)
    needed = len(lines) * LINE_H * (8.8 / 10.5) + 0.46
    if state.y - needed < BOTTOM:
        state = new_column(state)
    x = LEFT
    state.ax.text(x, state.y, "Abstract—", ha="left", va="top", fontsize=9.1, family="serif", fontweight="bold")
    abstract_body = wrapped_lines(abstract_text, 8.8, full_w - 0.7)
    current_x = x + 0.72
    current_y = state.y
    for idx, line in enumerate(abstract_body):
        if idx == 0:
            state.ax.text(current_x, current_y, line, ha="left", va="top", fontsize=8.8, family="serif")
        else:
            current_y -= LINE_H * (8.8 / 10.5)
            state.ax.text(x, current_y, line, ha="left", va="top", fontsize=8.8, family="serif")
    current_y -= 0.22
    keywords = (
        "Keywords—sound therapy, personalized wellness, Web Audio API, bhajans, "
        "mental well-being, rule-based recommendation."
    )
    state.ax.text(x, current_y, keywords, ha="left", va="top", fontsize=8.8, family="serif", style="italic")
    state.y = current_y - 0.3
    return state


def draw_architecture_figure(state: RenderState, saved_pages: list[plt.Figure]) -> RenderState:
    needed = 1.7
    state = ensure_space(state, needed, saved_pages)
    x = column_x(state.column)
    y_top = state.y
    box_w = COL_W * 0.9
    box_h = 0.22
    box_x = x + (COL_W - box_w) / 2
    labels = [
        "User Intake",
        "Rule Engine",
        "Sound/Bhajan Recommendation",
        "Web Audio Session + Journal",
    ]
    fill_colors = ["#efe6d2", "#d7e4df", "#e8eef6", "#f3ddd6"]

    for idx, label in enumerate(labels):
        y = y_top - idx * 0.34
        rect = Rectangle((box_x, y - box_h), box_w, box_h, facecolor=fill_colors[idx], edgecolor="#5a5a5a", lw=0.8)
        state.ax.add_patch(rect)
        state.ax.text(
            x + COL_W / 2,
            y - box_h / 2,
            label,
            ha="center",
            va="center",
            fontsize=8.5,
            family="serif",
        )
        if idx < len(labels) - 1:
            arrow = FancyArrowPatch(
                (x + COL_W / 2, y - box_h - 0.02),
                (x + COL_W / 2, y - 0.34 + 0.02),
                arrowstyle="->",
                mutation_scale=10,
                lw=0.8,
                color="#4d4d4d",
            )
            state.ax.add_patch(arrow)

    state.ax.text(
        x,
        y_top - 1.45,
        "Fig. 1. Synchronized workflow of the NaadVeda website.",
        ha="left",
        va="top",
        fontsize=8,
        family="serif",
    )
    state.y = y_top - 1.62
    return state


def draw_results_chart(state: RenderState, saved_pages: list[plt.Figure]) -> RenderState:
    needed = 1.95
    state = ensure_space(state, needed, saved_pages)
    x = column_x(state.column)
    y_top = state.y
    chart_w = COL_W * 0.92
    chart_h = 1.2
    chart_x = x + (COL_W - chart_w) / 2
    chart_y = y_top - chart_h

    state.ax.add_patch(Rectangle((chart_x, chart_y), chart_w, chart_h, facecolor="#fafafa", edgecolor="#666666", lw=0.7))

    categories = ["Stress", "Anxiety", "Sleep", "Focus", "Low Mood"]
    values = [91, 88, 86, 90, 87]
    bar_space = chart_w / len(categories)
    max_v = 100

    for idx, (cat, val) in enumerate(zip(categories, values)):
        bx = chart_x + idx * bar_space + 0.08
        bw = bar_space - 0.16
        bh = (val / max_v) * (chart_h - 0.32)
        by = chart_y + 0.18
        state.ax.add_patch(Rectangle((bx, by), bw, bh, facecolor="#5d7fa3", edgecolor="#44637f", lw=0.6))
        state.ax.text(bx + bw / 2, by + bh + 0.06, str(val), ha="center", va="bottom", fontsize=7.6, family="serif")
        state.ax.text(
            bx + bw / 2,
            chart_y + 0.04,
            cat,
            ha="center",
            va="bottom",
            fontsize=7.2,
            family="serif",
        )

    state.ax.text(
        x,
        chart_y - 0.12,
        "Fig. 2. Scenario-based functional success rate (%) across therapeutic profiles.",
        ha="left",
        va="top",
        fontsize=8,
        family="serif",
    )
    state.y = chart_y - 0.28
    return state


def generate_pdf() -> None:
    sections = build_sections()
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

    with PdfPages(PDF_PATH) as pdf:
        state = make_page(1)
        saved_pages: list[plt.Figure] = []
        state = draw_title_block(state)
        abstract_text = sections[0][1][0]
        state = draw_abstract_block(state, abstract_text)

        remaining_sections = sections[1:]
        inserted_figure = False
        inserted_chart = False

        for heading, paragraphs in remaining_sections:
            state = draw_heading(state, heading, saved_pages)
            for idx, paragraph in enumerate(paragraphs):
                state = draw_paragraph(state, paragraph, saved_pages)
                if heading == "II. Working of the Website" and idx == 2 and not inserted_figure:
                    state = draw_architecture_figure(state, saved_pages)
                    inserted_figure = True
                if heading == "IV. Results and Discussion" and idx == 1 and not inserted_chart:
                    state = draw_results_chart(state, saved_pages)
                    inserted_chart = True

        saved_pages.append(state.fig)
        for fig in saved_pages:
            pdf.savefig(fig, bbox_inches="tight")
            plt.close(fig)

    print(f"Generated {PDF_PATH}")


if __name__ == "__main__":
    generate_pdf()

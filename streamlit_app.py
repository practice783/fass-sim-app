from pathlib import Path
import streamlit as st
import streamlit.components.v1 as components

BASE_DIR = Path(__file__).resolve().parent
STANDALONE_HTML = BASE_DIR / "standalone" / "index.html"

st.set_page_config(
    page_title="FASS実務シミュレーション｜経理・財務ノベルADV",
    page_icon="📘",
    layout="wide",
    initial_sidebar_state="collapsed",
)

# Streamlitのデフォルト余白を最小化してアプリ本体を広く表示
st.markdown(
    """
    <style>
      .stMainBlockContainer, .block-container {
        padding-top: 0.4rem !important;
        padding-bottom: 0.4rem !important;
        padding-left: 0.5rem !important;
        padding-right: 0.5rem !important;
        max-width: 100% !important;
      }
      header[data-testid="stHeader"] {
        background: transparent;
      }
      iframe {
        border: none !important;
        border-radius: 12px;
      }
    </style>
    """,
    unsafe_allow_html=True,
)


@st.cache_data
def load_standalone_html() -> str:
    """ビルド済み standalone/index.html を読み込んで配信する。"""
    if not STANDALONE_HTML.exists():
        raise FileNotFoundError(
            "standalone/index.html が見つかりません。`npm run build:standalone` を実行してください。"
        )
    return STANDALONE_HTML.read_text(encoding="utf-8")


with st.sidebar:
    st.title("📘 表示設定")
    frame_height = st.slider(
        "アプリ表示高さ (px)",
        min_value=680,
        max_value=1400,
        value=860,
        step=20,
        help="お使いの画面サイズに合わせて表示高さを調整できます。",
    )
    st.caption("FASS実務シミュレーション（4分野統合対応・ノベルADV風）")

html_content = load_standalone_html()
components.html(html_content, height=frame_height, scrolling=True)

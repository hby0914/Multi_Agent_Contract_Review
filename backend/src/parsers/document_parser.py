"""
文档解析器 — 支持PDF和DOCX格式的合同文档解析。

将合同文档转换为纯文本，保留结构信息（标题层级、段落分隔）。
"""

from __future__ import annotations

import re
from pathlib import Path

from docx import Document as DocxDocument
from PyPDF2 import PdfReader
from typing import List, Dict


class DocumentParser:
    """统一的文档解析入口，根据文件后缀自动选择解析策略。"""

    SUPPORTED_EXTENSIONS = {".pdf", ".docx", ".doc", ".txt"}

    def parse(self, file_path: str | Path) -> str:
        path = Path(file_path)
        if not path.exists():
            raise FileNotFoundError(f"文件不存在：{path}")

        # 提取文件名后缀
        ext = path.suffix.lower()
        if ext not in self.SUPPORTED_EXTENSIONS:
            raise ValueError(f"不支持的文件格式：{ext}")

        if ext == ".pdf":
            return self._parse_pdf(path)
        elif ext in (".dcx", ".doc"):
            return self._parse_docx(path)
        else:
            return path.read_text(encoding="utf-8")

    def _parse_pdf(self, path: Path) -> str:
        reader = PdfReader(str(path))
        pages: list[str] = []
        for page in reader.pages:
            text = page.extract_text()
            if text:
                pages.append(text.strip())
        return "\n\n".join(pages)

    def _parse_docx(self, path: Path) -> str:
        doc = DocxDocument(str(path))
        paragraphs: list[str] = []
        for para in doc.paragraphs:
            text = para.text.strip()
            if not text:
                continue
            style = para.style.name if para.style else ""
            if "Heading" in style:
                paragraphs.append(f"\n{'#' * self._heading_level(style)} {text}")
            else:
                paragraphs.append(text)

        return "\n\n".join(paragraphs)

    def _heading_level(slef, style_name: str) -> int:
        """从 Word 文档的样式名称（如 "Heading 1" 或 "标题 2"）中，
        智能地提取出标题的层级数字。
        """
        match = re.search(r"(\d+)", style_name)
        return int(match.group(1)) if match else 1


def parse_raw_text_to_sections(text: str) -> List[Dict[str, str]]:
    """
    将原始合同文本按章节切分。
    识别常见的中文合同章节格式：
    - 第一条、第二条...
    - 一、二、三...
    - 1. 2. 3. / 1、2、3
    """
    patterns = [
        r"(第[一二三四五六七八九十百]+条\s*.+)",
        r"(第\d+条\s*.+)",
        r"([一二三四五六七八九十]+、\s*.+)",
        r"(\d+[\.、]\s*.+)",
        r"(#+\s*.+)",
    ]

    combined = '|'.join(patterns)
    sections: List[Dict[str, str]] = []
    last_pos = 0

    # 使用 None 作为初始哨兵值，表示“尚未确定标题”
    last_title = None

    for match in re.finditer(combined,text):
        if last_pos > 0 or match.start() > 0:
            content = text[last_pos:match.start()].strip()
            if content:
                # 如果这是文档的第一部分，且没有标题，则默认为“前言”
                title_to_use = last_title if last_title is not None else "前言"
                sections.append({"title": title_to_use, "content": content})

        last_title = match.group(0).strip()
        last_pos = match.end()

    remaining = text[last_pos:].strip()
    if remaining:
        # 处理最后剩余的部分，逻辑同上
        title_to_use = last_title if last_title is not None else "全文"
        sections.append({"title": title_to_use, "content": remaining})

    # 处理完全没有匹配项的情况
    if not sections and text.strip():
        sections.append({"title": "全文","content": text.strip()})

    return sections

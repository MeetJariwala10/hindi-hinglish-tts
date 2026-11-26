#!/usr/bin/env python3
"""Tests for the build: copy rules, escaping, the Markdown renderer, link mapping and dataset merging.

    python3 -m unittest discover -s scripts -p "test_*.py"

Plain unittest, no dependencies. Each test names the behaviour it protects.
"""
import json
import os
import sys
import tempfile
import unittest

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build  # noqa: E402
from markdown import render, inline  # noqa: E402
import static  # noqa: E402


class CopyRules(unittest.TestCase):
    def test_range_with_en_dash_reads_to(self):
        self.assertEqual(build.clean("20–90 h"), "20 to 90 h")

    def test_em_dash_in_prose_becomes_comma(self):
        self.assertEqual(build.clean("Open — and free"), "Open, and free")

    def test_count_followed_by_em_dash_reads_as_list(self):
        self.assertEqual(build.clean("10 — zh, en"), "10: zh, en")

    def test_lone_dash_means_missing(self):
        self.assertEqual(build.clean("—"), "")

    def test_arrows_become_words(self):
        self.assertEqual(build.clean("text → audio"), "text to audio")

    def test_quoted_text_drops_emoji(self):
        problems = []
        out = build.walk("Hindi ✅", "x", problems, quoted=True)
        self.assertEqual((out, problems), ("Hindi", []))

    def test_authored_text_reports_emoji(self):
        problems = []
        build.walk("Hindi ✅", "x", problems)
        self.assertEqual(len(problems), 1)


class Escaping(unittest.TestCase):
    def test_allowed_tags_survive(self):
        self.assertEqual(build.sanitize("<strong>a</strong> <code>b</code>"), "<strong>a</strong> <code>b</code>")

    def test_script_is_escaped(self):
        self.assertNotIn("<script", build.sanitize("<script>alert(1)</script>"))

    def test_attributes_are_not_allowed(self):
        self.assertNotIn("<b onclick", build.sanitize('<b onclick="x">y</b>'))


class Markdown(unittest.TestCase):
    def test_raw_html_is_shown_as_text(self):
        html, _ = render("<img src=x onerror=alert(1)>")
        self.assertNotIn("<img", html)

    def test_javascript_links_are_dropped(self):
        self.assertIn('href="#"', inline("[x](javascript:alert(1))"))

    def test_external_links_open_in_new_tab(self):
        self.assertIn('target="_blank"', inline("[x](https://example.org)"))

    def test_code_is_not_formatted(self):
        self.assertIn("<code>**a**</code>", inline("`**a**`"))

    def test_embed_comment_becomes_placeholder(self):
        html, _ = render("<!-- embed: models f=native,hi -->")
        self.assertIn('data-embed="models"', html)
        self.assertIn('data-args="f=native,hi"', html)

    def test_other_comments_disappear(self):
        html, _ = render("<!-- a note to editors -->")
        self.assertEqual(html.strip(), "")

    def test_headings_are_collected_with_ids(self):
        _, heads = render("## The one question\n\ntext")
        self.assertEqual(heads, [(2, "The one question", "the-one-question")])

    def test_checklists(self):
        html, _ = render("- [ ] one\n- [x] two")
        self.assertIn('class="checklist"', html)
        self.assertIn("checked", html)

    def test_tables(self):
        html, _ = render("| a | b |\n|---|---|\n| 1 | 2 |")
        self.assertIn("<th>a</th>", html)
        self.assertIn("<td>2</td>", html)


class Links(unittest.TestCase):
    def setUp(self):
        self.link = build.link_for({})

    def test_chapter_link_becomes_route(self):
        self.assertEqual(self.link("03-hinglish.md"), "#guide/hinglish")

    def test_chapter_heading_link_keeps_anchor(self):
        self.assertEqual(self.link("03-hinglish.md#the-recommendation"), "#guide/hinglish?at=the-recommendation")

    def test_site_link_becomes_hash(self):
        self.assertEqual(self.link("../site/index.html#models?f=native"), "#models?f=native")

    def test_repo_file_without_repo_url_stays_relative(self):
        self.assertEqual(self.link("../CONTRIBUTING.md"), "../CONTRIBUTING.md")

    def test_repo_file_with_repo_url_goes_to_github(self):
        link = build.link_for({"repo_url": "https://github.com/me/guide"})
        self.assertEqual(link("../research/x.md"), "https://github.com/me/guide/blob/main/research/x.md")

    def test_paths_outside_the_repo_are_refused(self):
        self.assertEqual(self.link("../../secret.txt"), "#")


class StaticTables(unittest.TestCase):
    """GitHub readers get a plain copy of every live table; the site shows only the live one."""

    BUNDLE = {"questions": [{"q": "Real latency", "a": "Measure it | yourself"}]}

    def test_embed_gets_a_static_copy(self):
        md = static.with_static("<!-- embed: questions -->\n\nAfter.\n", self.BUNDLE)
        self.assertIn("<!-- static -->\n- **Real latency.** Measure it \\| yourself\n<!-- /static -->", md)

    def test_rebuilding_is_stable(self):
        once = static.with_static("<!-- embed: questions -->\n\nAfter.\n", self.BUNDLE)
        self.assertEqual(static.with_static(once, self.BUNDLE), once)

    def test_site_skips_the_static_copy(self):
        md = static.with_static("<!-- embed: questions -->\n", self.BUNDLE)
        html, _ = render(md)
        self.assertIn('data-embed="questions"', html)
        self.assertNotIn("Real latency", html)

    def test_catalogue_links_become_site_pages_with_filters(self):
        link = build.link_for({})
        self.assertEqual(link("../catalogue/datasets.md#f=hi,qab"), "#datasets?f=hi,qab")
        self.assertEqual(link("../catalogue/models.md"), "#models")


class MergeCorpus(unittest.TestCase):
    """Datasets written by two research passes become one record, and the right pass decides each field."""

    def setUp(self):
        self.dir = tempfile.mkdtemp()
        self.old = build.RESEARCH
        build.RESEARCH = self.dir

    def tearDown(self):
        build.RESEARCH = self.old

    def write(self, area, *recs):
        with open(os.path.join(self.dir, f"expressive-datasets-{area}.jsonl"), "w") as f:
            for r in recs:
                f.write(json.dumps(r) + "\n")

    def test_same_name_merges_and_each_pass_owns_its_language(self):
        self.write("english", {"name": "Svarah", "english": "indian-accented", "hindi": "no", "hours": 9.6})
        self.write("hindi", {"name": "Svarah", "english": "no", "hindi": "part"})
        out = build.merge_corpus([])
        self.assertEqual(len(out), 1)
        self.assertEqual(out[0]["english"], "indian-accented")
        self.assertEqual(out[0]["hindi"], "part")
        self.assertEqual(out[0]["hours"], 9.6)

    def test_shared_repository_does_not_merge_different_datasets(self):
        link = {"hf": "https://huggingface.co/datasets/amphion/Emilia-Dataset"}
        self.write("english", {"name": "Emilia", "links": link, "commercial": "no"},
                   {"name": "Emilia-YODAS", "links": link, "commercial": "yes"})
        names = {d["name"]: d["commercial"] for d in build.merge_corpus([])}
        self.assertEqual(names, {"Emilia": "no", "Emilia-YODAS": "yes"})

    def test_a_later_line_corrects_an_earlier_one(self):
        self.write("hindi", {"name": "X", "hours": 1}, {"name": "X", "hours": 2})
        self.assertEqual(build.merge_corpus([])[0]["hours"], 2)


if __name__ == "__main__":
    unittest.main()

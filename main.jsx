import { jsxDEV } from "react/jsx-dev-runtime";
import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { Player } from "@websim/remotion/player";
import { DialogueComposition } from "./composition.jsx";
import { CharacterManager } from "./characterManager.js";
const characterManager = new CharacterManager();
function App() {
  const [characters, setCharacters] = useState([]);
  const [selectedSlots, setSelectedSlots] = useState({ 1: null, 2: null });
  const [activeSlot, setActiveSlot] = useState(1);
  const [prompt, setPrompt] = useState("");
  const [dialogue, setDialogue] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showVideo, setShowVideo] = useState(false);
  const [imagePicker, setImagePicker] = useState({ openIndex: -1, options: [] });
  const [spoilers, setSpoilers] = useState(true);
  useEffect(() => {
    loadCharacters();
  }, []);
  async function loadCharacters() {
    try {
      const response = await fetch("/hades2_characters.updated.json");
      const data = await response.json();
      const allCharacters = [];
      for (const [category, characterList] of Object.entries(data)) {
        for (const character of characterList) {
          if (character.name) {
            allCharacters.push({
              name: character.name,
              category,
              ...character
            });
          }
        }
      }
      setCharacters(allCharacters);
    } catch (error) {
      console.error("Error loading characters:", error);
    }
  }
  function selectCharacter(characterName) {
    const assignedSlot = selectedSlots[1] === characterName ? 1 : selectedSlots[2] === characterName ? 2 : null;
    if (assignedSlot) {
      setSelectedSlots((p) => ({ ...p, [assignedSlot]: null }));
      setActiveSlot(assignedSlot);
      return;
    }
    const otherSlot = activeSlot === 1 ? 2 : 1;
    if (selectedSlots[otherSlot] === characterName) return;
    setSelectedSlots((p) => ({ ...p, [activeSlot]: characterName }));
    if (activeSlot === 1 && !selectedSlots[2]) setActiveSlot(2);
    else if (activeSlot === 2 && !selectedSlots[1]) setActiveSlot(1);
  }
  async function generateDialogue() {
    if (!selectedSlots[1] || !selectedSlots[2] || !prompt) {
      alert("Please select both characters and enter a prompt");
      return;
    }
    const character1 = characters.find((c) => c.name === selectedSlots[1]);
    const character2 = characters.find((c) => c.name === selectedSlots[2]);
    setLoading(true);
    setShowVideo(false);
    try {
      const character1Info = `Character 1: ${character1.name}
Personality: ${character1.characteristics_and_personality}${spoilers ? `
Background: ${character1.background}` : ""}`;
      const character2Info = `Character 2: ${character2.name}
Personality: ${character2.characteristics_and_personality}${spoilers ? `
Background: ${character2.background}` : ""}`;
      const systemPrompt = `You are a creative writer for Hades 2. Generate authentic dialogue between characters based on their personalities${spoilers ? " and backgrounds" : ""}.

${character1Info}

${character2Info}

Generate exactly 5 lines of dialogue (1-2 sentences each) that feel authentic to these characters. Alternate speakers, starting with ${character1.name}. Include the character name and suggest an appropriate emotion for each line based on their personality and the context.

Available emotions for ${character1.name}: ${characterManager.getAvailableEmotions(character1.name).join(", ") || "default"}
Available emotions for ${character2.name}: ${characterManager.getAvailableEmotions(character2.name).join(", ") || "default"}

Format as JSON array with this exact structure:
[
  {
    "character": "Character Name",
    "text": "Dialogue text (1-2 sentences)",
    "emotion": "emotion_name or null"
  }
]

Make sure:
- Exactly 5 lines total
- Each character speaks at least twice
- Emotions match available options or use null for default
- Dialogue relates to this scenario: ${prompt}`;
      const completion = await websim.chat.completions.create({
        messages: [{ role: "user", content: systemPrompt }],
        json: true
      });
      const dialogueData = JSON.parse(completion.content);
      const dialogueWithImages = dialogueData.map((line) => {
        const characterName = line.character;
        const emotion = line.emotion && line.emotion !== "null" ? String(line.emotion).toLowerCase().replace(/\\s+/g, "-") : null;
        const imagePath = characterManager.getCharacterImage(characterName, emotion);
        return {
          character: characterName,
          text: line.text,
          image: imagePath,
          emotion
        };
      });
      setDialogue(dialogueWithImages);
      setShowVideo(true);
    } catch (error) {
      console.error("Error generating dialogue:", error);
      alert("Error generating dialogue. Please try again.");
    } finally {
      setLoading(false);
    }
  }
  function updateLineText(index, newText) {
    setDialogue((prev) => {
      const copy = prev ? [...prev] : [];
      copy[index] = { ...copy[index], text: newText };
      return copy;
    });
  }
  function openImagePicker(index) {
    if (!dialogue) return;
    const charName = dialogue[index].character;
    const emotions = characterManager.getAvailableEmotions(charName);
    const options = [null, ...emotions];
    setImagePicker({ openIndex: index, options });
  }
  function selectImageForLine(option) {
    setDialogue((prev) => {
      const copy = prev ? [...prev] : [];
      const line = { ...copy[imagePicker.openIndex] };
      const emotion = option;
      line.emotion = emotion;
      line.image = characterManager.getCharacterImage(line.character, emotion);
      copy[imagePicker.openIndex] = line;
      return copy;
    });
    setImagePicker({ openIndex: -1, options: [] });
  }
  function closeImagePicker() {
    setImagePicker({ openIndex: -1, options: [] });
  }
  return /* @__PURE__ */ jsxDEV("div", { className: "container", children: [
    /* @__PURE__ */ jsxDEV("h1", { children: "Hades 2 Episode Generator" }, void 0, false, {
      fileName: "<stdin>",
      lineNumber: 167,
      columnNumber: 13
    }, this),
    /* @__PURE__ */ jsxDEV("div", { className: "character-select-screen", children: [
      /* @__PURE__ */ jsxDEV("h2", { children: "Select Characters" }, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 170,
        columnNumber: 17
      }, this),
      /* @__PURE__ */ jsxDEV("div", { className: "character-grid", children: characters.map((character) => /* @__PURE__ */ jsxDEV(
        "div",
        {
          className: `character-portrait ${Object.values(selectedSlots).includes(character.name) ? "selected" : ""}`,
          onClick: () => selectCharacter(character.name),
          children: [
            /* @__PURE__ */ jsxDEV(
              "img",
              {
                src: characterManager.getCharacterImage(character.name),
                alt: character.name
              },
              void 0,
              false,
              {
                fileName: "<stdin>",
                lineNumber: 179,
                columnNumber: 29
              },
              this
            ),
            /* @__PURE__ */ jsxDEV("div", { className: "character-name", children: character.name }, void 0, false, {
              fileName: "<stdin>",
              lineNumber: 183,
              columnNumber: 29
            }, this)
          ]
        },
        character.name,
        true,
        {
          fileName: "<stdin>",
          lineNumber: 174,
          columnNumber: 25
        },
        this
      )) }, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 172,
        columnNumber: 17
      }, this),
      /* @__PURE__ */ jsxDEV("div", { className: "selected-characters", children: [1, 2].map((slotNum) => /* @__PURE__ */ jsxDEV(
        "div",
        {
          className: `character-slot ${activeSlot === slotNum ? "active" : ""} ${selectedSlots[slotNum] ? "selected" : ""}`,
          onClick: () => setActiveSlot(slotNum),
          children: [
            /* @__PURE__ */ jsxDEV("div", { className: "slot-label", children: [
              "Player ",
              slotNum
            ] }, void 0, true, {
              fileName: "<stdin>",
              lineNumber: 195,
              columnNumber: 29
            }, this),
            /* @__PURE__ */ jsxDEV("div", { className: "slot-character", children: selectedSlots[slotNum] || "Select Character" }, void 0, false, {
              fileName: "<stdin>",
              lineNumber: 196,
              columnNumber: 29
            }, this),
            /* @__PURE__ */ jsxDEV("div", { className: "slot-portrait", children: selectedSlots[slotNum] && /* @__PURE__ */ jsxDEV(
              "img",
              {
                src: characterManager.getCharacterImage(selectedSlots[slotNum]),
                alt: selectedSlots[slotNum]
              },
              void 0,
              false,
              {
                fileName: "<stdin>",
                lineNumber: 201,
                columnNumber: 37
              },
              this
            ) }, void 0, false, {
              fileName: "<stdin>",
              lineNumber: 199,
              columnNumber: 29
            }, this)
          ]
        },
        slotNum,
        true,
        {
          fileName: "<stdin>",
          lineNumber: 190,
          columnNumber: 25
        },
        this
      )) }, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 188,
        columnNumber: 17
      }, this)
    ] }, void 0, true, {
      fileName: "<stdin>",
      lineNumber: 169,
      columnNumber: 13
    }, this),
    /* @__PURE__ */ jsxDEV("div", { className: "prompt-section", children: [
      /* @__PURE__ */ jsxDEV("label", { htmlFor: "dialogue-prompt", children: "Dialogue Prompt:" }, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 213,
        columnNumber: 17
      }, this),
      /* @__PURE__ */ jsxDEV(
        "textarea",
        {
          id: "dialogue-prompt",
          placeholder: "Enter a scenario or topic for the dialogue...",
          value: prompt,
          onChange: (e) => setPrompt(e.target.value)
        },
        void 0,
        false,
        {
          fileName: "<stdin>",
          lineNumber: 214,
          columnNumber: 17
        },
        this
      )
    ] }, void 0, true, {
      fileName: "<stdin>",
      lineNumber: 212,
      columnNumber: 13
    }, this),
    /* @__PURE__ */ jsxDEV("div", { className: "cta-bar", children: [
      /* @__PURE__ */ jsxDEV("div", { className: "toggle-container", children: [
        /* @__PURE__ */ jsxDEV("label", { htmlFor: "spoiler-toggle", children: "Include Spoilers" }, void 0, false, {
          fileName: "<stdin>",
          lineNumber: 224,
          columnNumber: 21
        }, this),
        /* @__PURE__ */ jsxDEV("label", { className: "switch", children: [
          /* @__PURE__ */ jsxDEV(
            "input",
            {
              id: "spoiler-toggle",
              type: "checkbox",
              checked: spoilers,
              onChange: () => setSpoilers(!spoilers)
            },
            void 0,
            false,
            {
              fileName: "<stdin>",
              lineNumber: 226,
              columnNumber: 25
            },
            this
          ),
          /* @__PURE__ */ jsxDEV("span", { className: "slider round" }, void 0, false, {
            fileName: "<stdin>",
            lineNumber: 232,
            columnNumber: 25
          }, this)
        ] }, void 0, true, {
          fileName: "<stdin>",
          lineNumber: 225,
          columnNumber: 21
        }, this)
      ] }, void 0, true, {
        fileName: "<stdin>",
        lineNumber: 223,
        columnNumber: 17
      }, this),
      /* @__PURE__ */ jsxDEV("button", { onClick: generateDialogue, children: "Generate Dialogue" }, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 235,
        columnNumber: 17
      }, this)
    ] }, void 0, true, {
      fileName: "<stdin>",
      lineNumber: 222,
      columnNumber: 13
    }, this),
    loading && /* @__PURE__ */ jsxDEV("div", { className: "loading", children: [
      /* @__PURE__ */ jsxDEV("div", { className: "spinner" }, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 240,
        columnNumber: 21
      }, this),
      /* @__PURE__ */ jsxDEV("p", { children: "Generating dialogue..." }, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 241,
        columnNumber: 21
      }, this)
    ] }, void 0, true, {
      fileName: "<stdin>",
      lineNumber: 239,
      columnNumber: 17
    }, this),
    dialogue && /* @__PURE__ */ jsxDEV("div", { className: "dialogue-container", children: [
      /* @__PURE__ */ jsxDEV("h2", { children: "Generated Dialogue" }, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 247,
        columnNumber: 21
      }, this),
      /* @__PURE__ */ jsxDEV("div", { id: "dialogue-lines", children: dialogue.map((line, index) => /* @__PURE__ */ jsxDEV("div", { className: "dialogue-line", children: [
        /* @__PURE__ */ jsxDEV("div", { className: "dialogue-line-left", children: /* @__PURE__ */ jsxDEV(
          "img",
          {
            src: line.image,
            alt: line.character,
            className: "dialogue-thumb",
            style: { cursor: "pointer" },
            title: "Click to change image",
            onClick: () => openImagePicker(index)
          },
          void 0,
          false,
          {
            fileName: "<stdin>",
            lineNumber: 252,
            columnNumber: 37
          },
          this
        ) }, void 0, false, {
          fileName: "<stdin>",
          lineNumber: 251,
          columnNumber: 33
        }, this),
        /* @__PURE__ */ jsxDEV("div", { className: "dialogue-line-right", children: [
          /* @__PURE__ */ jsxDEV("div", { className: "dialogue-character", children: line.character }, void 0, false, {
            fileName: "<stdin>",
            lineNumber: 262,
            columnNumber: 37
          }, this),
          /* @__PURE__ */ jsxDEV("textarea", { className: "dialogue-edit", value: line.text, onChange: (e) => updateLineText(index, e.target.value) }, void 0, false, {
            fileName: "<stdin>",
            lineNumber: 263,
            columnNumber: 37
          }, this)
        ] }, void 0, true, {
          fileName: "<stdin>",
          lineNumber: 261,
          columnNumber: 33
        }, this)
      ] }, index, true, {
        fileName: "<stdin>",
        lineNumber: 250,
        columnNumber: 29
      }, this)) }, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 248,
        columnNumber: 21
      }, this)
    ] }, void 0, true, {
      fileName: "<stdin>",
      lineNumber: 246,
      columnNumber: 17
    }, this),
    showVideo && dialogue && /* @__PURE__ */ jsxDEV("div", { className: "video-container", children: [
      /* @__PURE__ */ jsxDEV("h2", { children: "Video Preview" }, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 273,
        columnNumber: 21
      }, this),
      /* @__PURE__ */ jsxDEV("div", { id: "player-wrapper", children: /* @__PURE__ */ jsxDEV(
        Player,
        {
          component: DialogueComposition,
          durationInFrames: dialogue.length * 90,
          fps: 30,
          compositionWidth: 540,
          compositionHeight: 960,
          loop: false,
          controls: true,
          inputProps: { dialogue },
          autoplay: true,
          style: { width: "100%", height: "100%" }
        },
        void 0,
        false,
        {
          fileName: "<stdin>",
          lineNumber: 275,
          columnNumber: 25
        },
        this
      ) }, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 274,
        columnNumber: 21
      }, this)
    ] }, void 0, true, {
      fileName: "<stdin>",
      lineNumber: 272,
      columnNumber: 17
    }, this),
    imagePicker.openIndex > -1 && /* @__PURE__ */ jsxDEV("div", { className: "image-picker-backdrop", onClick: closeImagePicker, children: /* @__PURE__ */ jsxDEV("div", { className: "image-picker", onClick: (e) => e.stopPropagation(), children: [
      /* @__PURE__ */ jsxDEV("h3", { children: [
        "Choose image for ",
        /* @__PURE__ */ jsxDEV("span", { className: "upper", children: dialogue[imagePicker.openIndex].character }, void 0, false, {
          fileName: "<stdin>",
          lineNumber: 295,
          columnNumber: 46
        }, this)
      ] }, void 0, true, {
        fileName: "<stdin>",
        lineNumber: 295,
        columnNumber: 25
      }, this),
      /* @__PURE__ */ jsxDEV("div", { className: "image-picker-grid", children: imagePicker.options.map((opt, i) => {
        const imgPath = characterManager.getCharacterImage(dialogue[imagePicker.openIndex].character, opt);
        const label = opt || "default";
        return /* @__PURE__ */ jsxDEV("button", { className: "image-option", onClick: () => selectImageForLine(opt), children: [
          /* @__PURE__ */ jsxDEV("img", { src: imgPath, alt: label }, void 0, false, {
            fileName: "<stdin>",
            lineNumber: 302,
            columnNumber: 41
          }, this),
          /* @__PURE__ */ jsxDEV("div", { className: "image-label", children: label }, void 0, false, {
            fileName: "<stdin>",
            lineNumber: 303,
            columnNumber: 41
          }, this)
        ] }, i, true, {
          fileName: "<stdin>",
          lineNumber: 301,
          columnNumber: 37
        }, this);
      }) }, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 296,
        columnNumber: 25
      }, this),
      /* @__PURE__ */ jsxDEV("button", { className: "close-picker", onClick: closeImagePicker, children: "Close" }, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 308,
        columnNumber: 25
      }, this)
    ] }, void 0, true, {
      fileName: "<stdin>",
      lineNumber: 294,
      columnNumber: 21
    }, this) }, void 0, false, {
      fileName: "<stdin>",
      lineNumber: 293,
      columnNumber: 17
    }, this)
  ] }, void 0, true, {
    fileName: "<stdin>",
    lineNumber: 166,
    columnNumber: 9
  }, this);
}
createRoot(document.getElementById("app")).render(/* @__PURE__ */ jsxDEV(App, {}, void 0, false, {
  fileName: "<stdin>",
  lineNumber: 316,
  columnNumber: 51
}));

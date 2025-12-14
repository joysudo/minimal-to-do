import { useState } from 'react'
import './App.css'

function App() {
  // initialize array of line objects
  const [lines, setLines] = useState([{text: '', checked: false, indent: 0}]);
  // const [focusedLine, setFocusedLine] = useState(0); // starts on first line

  const parseAndHighlight = (text, isChecked) => {
    if (isChecked) {
      return [{ type: 'text', content: text }];
    }

    const regex = /\(due (\d{1,2})\/(\d{1,2})\)/gi;
    const parts = [];
    let lastIndex = 0;
    let match;

    while ((match = regex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        parts.push({
          type: 'text',
          content: text.slice(lastIndex, match.index)
        });
      }

      const dueDate = new Date(new Date().getFullYear(), parseInt(match[1]) - 1, parseInt(match[2]));
      const today = new Date();
      if (dueDate < today) {
        dueDate.setFullYear(dueDate.getFullYear() + 1);
      }
      const diffDays = Math.ceil((dueDate - today) / (1000*60*60*24));
      let opacity = 0;
      let shouldHighlight = false;
      if (diffDays <= 7) {
        shouldHighlight = true;
        opacity = 1 - (diffDays / 8);
      }
      
      parts.push({
        type: 'date',
        content: match[0],
        opacity: opacity,
        shouldHighlight: shouldHighlight
      });
      
      lastIndex = regex.lastIndex;
    }
    
    if (lastIndex < text.length) {
      parts.push({
        type: 'text',
        content: text.slice(lastIndex)
      });
    }
    return parts;
  };


  const handleTextChange = (index, value) => {
    const newLines = [...lines];
    newLines[index].text = value;
    setLines(newLines);
  };

  const toggleCheck = (index) => {
    const newLines = [...lines];
    newLines[index].checked = !newLines[index].checked;
    setLines(newLines);
  }

  return (
    <>
    {lines.map((line, index) => (
      // wrapper for each line
      <div style={{ display: 'flex', alignItems: 'flex-start', marginLeft: `${line.indent * 2}rem`}}>
        <input //checkbox
          type='checkbox'
          checked={line.checked}
          onChange={() => toggleCheck(index)}
          style={{ cursor: 'pointer' }}
        />
        <input
          type='text'
          value={line.text}
          onChange={(e) => handleTextChange(index, e.target.value)}
          style={{caretColor: 'black', color: 'transparent'}}
        />
        <div style={{ position: 'absolute', pointerEvents: 'none' }}> {/* this is the display layer */}
          {line.checked ? line.text : parseAndHighlight(line.text, line.checked).map((part) => {
            if (part.type === 'text') {
              return <span>{part.content}</span>;
            } else {
              if (part.shouldHighlight) {
                return (
                  <span style={{opacity: part.opacity, color: 'purple'}}>{part.content}</span>
                )
              } else {
                return <span>{part.content}</span> // return regular schmegular line
              }
            }
          })}
        </div>
      </div>
    ))}
    </>
  )
}

export default App

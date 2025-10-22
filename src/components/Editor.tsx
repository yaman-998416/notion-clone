import { locales } from '@blocknote/core';
import { useCreateBlockNote } from '@blocknote/react';
import '@blocknote/mantine/style.css';
import { BlockNoteView } from '@blocknote/mantine';

// これはブロックごと入力ができるようにするファイル

interface EditorProps {
  onChange: (value: string) => void;
  initialContent?: string | null;
}

function Editor({ onChange, initialContent }: EditorProps) {
  const editor=useCreateBlockNote({
    dictionary: locales.ja, // ✅ locales は core から直接取る
    initialContent:
      initialContent != null ? JSON.parse(initialContent) : undefined,
  
    // イニシャルデータがある場合、supabaseから撮ってきて表示してあげる
  });

  // 条件 ? 値1 : 値2
// 条件 が true の場合 → 値1 が返る
// 条件 が false の場合 → 値2 が返る

// useCreateBlockNote
// → 「ノートを書くためのエディタ（メモ帳みたいなもの）を作る魔法の道具」。BlockNote のエディタを作る React フック



  return (
    <div>
      <BlockNoteView 
      editor={editor}
       onChange={()=>onChange(JSON.stringify(editor.document))}
      //  これは Editor や BlockNoteView の内容が変わったときに呼ばれる関数
      //  function() {} equals to ()=>
      // Editorの内容が変わったら、現在の editor.document を JSON 文字列にして、親コンポーネントの onChange に渡す
       />
    </div>
  );
}

export default Editor;

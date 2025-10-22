
import { useState } from 'react';
import TextAreaAutoSize from 'react-textarea-autosize';
import { Note } from '../modules/notes/note.entity';
// こどもコンポーネント（ノート内容表示のUIに近い部分）
interface TitleInputProps {
  initialData: Note;
  onTitleChange: (val: string) => void;
}

export function TitleInput({ initialData, onTitleChange }: TitleInputProps) {
  const [value,setValue]=useState(initialData.title?? '無題');  

  // 関数（function） とは、
// 「何かをしたい処理をまとめて、あとで呼び出せるようにしたもの」

  const handleInputChange =(value:string)=>{
    // handleInputChange という関数は、文字列（value）を受け取ったら、
    setValue(value);
    // まず setValue(value) で state（状態）を更新し、
    onTitleChange(value);
    // 次に onTitleChange(value) を呼び出して、親コンポーネントにも変更を伝える。
  }
  return (
    <div className="pl-[54px] group relative">
      <TextAreaAutoSize
        className="text-5xl bg-transparent font-bold break-words outline-none text-[#3F3F3F 
        resize-none"
        value={value}
        // 入力欄（inputなど）の中身をReactのstateとつなげる
        // ステイト（state）は、今の状態（データ）を覚えておく箱

        onChange={(e)=>handleInputChange(e.target.value)}
        // onChange が起きたとき（＝入力されたとき）に、e.target.value（入力された文字）を取り出して、andleInputChange() に渡す。
      />
    </div>
  );
}

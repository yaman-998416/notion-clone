import { atom, useAtom } from "jotai";
import { Note } from "./note.entity";

// グローバルステート

const noteAtom =atom<Note[]>([]);

export const useNoteStore =() =>{
    const [notes,setNotes] = useAtom(noteAtom);
    
    const set =(newNotes:Note[])=>{
        setNotes((oldNotes)=>{
            const combineNotes =[...oldNotes,...newNotes];

            const uniqueNotes:{[key:number]:Note}={};
            
            for(const note of combineNotes){
                uniqueNotes[note.id]=note;
            }


            return Object.values(uniqueNotes); 
        });

    };

    // グローバルステートから渡ってきたアイディーから子孫を洗いだしてから、親要素も含めIdと一致しているものから削除していく処理を実行
    const deleteNote =(id: number)=>{
      const findChildrenIds = (parentId:number):number[]=>{
        // 子供のーとの配列が全て入ってる(childIDs)
        const childrenIds = notes
        .filter((note)=>note.parent_document==parentId)
        // 親のノートをフィルターで探し、
        .map((child)=>child.id);
        return childrenIds.concat(
          ...childrenIds.map(childId=>findChildrenIds(childId))
        );
        // またチルドレンIdをマップで回し、それらの更なる子供をfindChildrenIdで見つけてくるという再帰的な動きをしている。
      };
const childrenIds =findChildrenIds(id);
// 削除しなければいけないID＝ [childrenIds,id]
setNotes(oldNotes => oldNotes.filter(note=> ![...childrenIds,id].includes(note.id)))
// セットのーつ（！以下の条件を満たさなければ、setNotes)という条件で削除

    };
    
    const getOne =(id:number)=>notes.find((note)=>note.id ==id);
    const clear = () => setNotes([]);

      return {  // ← 追加
    getAll: () => notes,
    getOne,
    set,
    delete:deleteNote,
    clear,
  };
};
    

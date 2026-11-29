import { SearchModel } from "./search";

export class MusicRouter{
    public static isChanged:boolean = false;
    public static async setUrl(hookfunc:React.Dispatch<React.SetStateAction<string>>):Promise<void>{
        const url = await SearchModel.getAudioUrl();
        hookfunc(url);
    }
    private static hooks:Map<string,React.Dispatch<React.SetStateAction<string>>> = new Map();
    public static register(key:string,func:React.Dispatch<React.SetStateAction<string>>):void{
        if(!MusicRouter.hooks.has(key)){
            MusicRouter.hooks.set(key,func);
            console.log("register",key);
        }
    }
    public static gethook(key:string):React.Dispatch<React.SetStateAction<string>>{
        return MusicRouter.hooks.get(key)!;
    }
    public static async changeMusicRight(){
        MusicRouter.isChanged = true;
        SearchModel.changeAudioUrl(true);
    }
    public static async changeMusicLeft(){
        MusicRouter.isChanged = true;
        SearchModel.changeAudioUrl(false);
    }
    public static getIsChanged(){
        return MusicRouter.isChanged;
    }
}
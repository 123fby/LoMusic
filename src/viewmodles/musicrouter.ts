import { SearchModel } from "./search";

export class MusicRouter{
    private static __dict__:Map<string,any> = new Map();
    public static isChanged:boolean = false;
    public static async setUrl(hookfunc:React.Dispatch<React.SetStateAction<string>>):Promise<void>{
        const url = await SearchModel.getAudioUrl();
        MusicRouter.setMap("audioUrl",url);
        let hook=MusicRouter.gethook("audioUrl");
        hook(url);
        console.log("audioUrl hook",hook.name);
        hookfunc(url);
    }
    private static hooks:Map<string,React.Dispatch<React.SetStateAction<string>>> = new Map();
    public static register(key:string,func:React.Dispatch<React.SetStateAction<string>>):void{
            MusicRouter.hooks.set(key,func);
            console.log("register",key);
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
    public static getLyrics(){
        return SearchModel.getLyrics();
    }
    public static getMusicName(){
        return SearchModel.getTitle();
    }
    public static setMap(key:string,value:any):void{
        MusicRouter.__dict__.set(key,value);
    }
    public static getMap(key:string):any{
        return MusicRouter.__dict__.get(key);
    }
    public static getAllMap():Map<string,any>{
        return MusicRouter.__dict__;
    }
    private static listeners: Map<string, Set<() => void>> = new Map();
    public static subscribe(key:string,listener: () => void):()=>void {
        let callbacks= MusicRouter.listeners.get(key);
        if (!callbacks) {
            callbacks = new Set();
            MusicRouter.listeners.set(key, callbacks);
        }
        callbacks.add(listener);
        return () => {
            callbacks.delete(listener);
            if (callbacks.size === 0) {
                MusicRouter.listeners.delete(key);
            }
        };
    }
}
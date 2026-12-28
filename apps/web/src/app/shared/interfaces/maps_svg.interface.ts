export interface MapSvg{
    xlmns : string,
    viewBox : ViewBox,
    contentPath : MapSvgPath[],
    contentGroup : MapSvgGroupe[],
    /** Where the capital of each territory is, when the outline knows it. */
    capitals?: { id: string, x: number, y: number }[]
}
interface MapSvgGroupe {
    id : string,
    class : string,
    contentPath : MapSvgPath[]
}
interface MapSvgPath {
    id : string,
    class : string,
    d : string
}


interface ViewBox{
    x:number,
    y:number,
    width:number,
    height:number
}
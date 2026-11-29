import {useEffect} from 'react'

export default function PageHeading ({title, className='', showHeading=false}) {
    useEffect(()=>{
        const previousTitle=document.title
        document.title = `${title} | Restaurant`

        return ()=>{
            document.title=previousTitle
        }
    }, [title])

    if (!showHeading) {
        return null
    }
        
    return <h1 className={className}>{title}</h1>
}
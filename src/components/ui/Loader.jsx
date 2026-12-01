export default function Loader({message='Завантаження даних...'}){
    return (
        <div className="loader-container" style={{textAlign: 'center', padding: '40px'}}>
            <div className="spinner" style={{fontSize: '24px', marginBottom: '10px'}}>⏳</div>
            <p>{message}</p>
        </div>
    )
}
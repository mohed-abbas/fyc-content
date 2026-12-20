switch ReactDOM.querySelector("#root") {
| Some(racine) => ReactDOM.Client.createRoot(racine)->ReactDOM.Client.Root.render(<App />)
| None => ()
}

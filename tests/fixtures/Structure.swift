Text("Start").frame(width: 40).lineLimit(1).dynamicTypeSize(.large)
Image(systemName: "star").onTapGesture { act() }
Button("Save") {}.accessibilityLabel("")
Text(title).sheet(isPresented: $shown) { Panel() }
let animation = Animation.linear.repeatForever()
WindowGroup { Editor() }.windowResizability(.contentSize)

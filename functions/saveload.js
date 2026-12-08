function generateSaveFile(data, filename, filetype) {
    const blob = new Blob(data, {type: filetype})

    const url = URL.createObjectURL(blob)

    const link = document.createElement("a")
    link.href = url
    link.download = filename

    document.body.appendChild(link)
    link.click()

    document.body.removeChild(link)
    setTimeout(() => URL.revokeObjectURL(url), 500)
}
    const SentenceInput = document.getElementById("sentence")
    const WordInput = document.getElementById("word")
    const submitBtn = document.getElementById("search-btn")
    
//========Listen for the button click event.
    submitBtn.addEventListener("click", (event) =>{
        event.preventDefault();
        
        const sentence = SentenceInput.value;
        const word = WordInput.value;

//======= Check if the word exists in the sentence (true or false).
        let isInSentence = sentence.includes(word)

        const foundResult = document.getElementById("found-result")
        const countResult = document.getElementById("count-result")

        if(isInSentence === true){
            foundResult.textContent = "Word found: YES ✅"
        }else{
            foundResult.textContent = "Word found: NO ❌️"
        }

//==========Count how many times the word appears in the sentence.
        let words = sentence.split(" ");
        const count = words.filter(item => item === word).length;

        countResult.textContent = `Word count: ${count}`
         

    });
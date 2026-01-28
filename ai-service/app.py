from flask import Flask, request, jsonify
from sentiment import analyze_sentiment

app = Flask(__name__)

@app.route('/analyze',methods=["POST"])

def analyze():
    data =  request.get_json()
    text = data.get("text", "")
    sentiment = analyze_sentiment(text)

    return jsonify({
        "sentiment":sentiment
    })

if __name__ == '__main__':
    app.run(port=6000)
package ma.translate.jakarta.hello;


import com.google.genai.Client;
import com.google.genai.types.GenerateContentResponse;

public class Test {
  public static void main(String[] args) {
    Client client = Client.builder().apiKey("AIzaSyAQF7EQKZfnL5DGnvipj8hdunrYrlNgbrc").build();

    GenerateContentResponse response =
        client.models.generateContent(
            "gemini-2.5-flash",
            "Explain how AI works in a few words",
            null);

    System.out.println(response.text());
  }
}
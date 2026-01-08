package ma.translate.jakarta.hello;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;

import jakarta.json.Json;
import jakarta.json.JsonObject;
import jakarta.ws.rs.DefaultValue;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.QueryParam;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;

class LLMClient {

  private static final String API_KEY = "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" ;

  

  public static String translate(String text, String to) {
    try {
      HttpClient client = HttpClient.newHttpClient();

      String prompt = "Detect the language of the following text and translate it to " + to +
          ". Return only the translation, without extra explanation:\n" + text;

      String body = """
          {
            "model": "kwaipilot/kat-coder-pro:free",
            "messages": [
              { "role": "user", "content": "%s" }
            ]
          }
                    """.formatted(escapeJson(prompt));

      HttpRequest request = HttpRequest.newBuilder()
          .uri(URI.create("https://openrouter.ai/api/v1/chat/completions"))
          .header("Content-Type", "application/json")
          .header("Authorization", "Bearer " + API_KEY)
          .POST(HttpRequest.BodyPublishers.ofString(body))
          .build();

      HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());

      return parseOpenRouterResponse(response.body());

    } catch (Exception e) {
      return "Error: " + e.getMessage();
    }
  }

  private static String escapeJson(String s) {
    return s.replace("\\", "\\\\")
        .replace("\"", "\\\"")
        .replace("\n", "\\n")
        .replace("\r", "\\r")
        .replace("\t", "\\t");
  }

  private static String parseOpenRouterResponse(String responseJson) {
    try {
      int idx = responseJson.indexOf("\"content\":");
      if (idx == -1) {
        return "Invalid response: " + responseJson;
      }
      int start = responseJson.indexOf("\"", idx + 10) + 1;
      int end = responseJson.indexOf("\"", start);
      return responseJson.substring(start, end);
    } catch (Exception e) {
      return "Parsing error: " + e.getMessage();
    }
  }

}

@Path("translate")
public class TranslateResource {

  @GET
  @Produces(MediaType.APPLICATION_JSON)
  public Response translate(@QueryParam("text") String text,
      @QueryParam("to") @DefaultValue("darija") String toLang) {

    if (text == null || text.isBlank()) {
      JsonObject error = Json.createObjectBuilder()
          .add("error", "Text cannot be empty")
          .build();
      return Response.status(400).entity(error.toString()).build();
    }

    String result = LLMClient.translate(text, toLang);

    JsonObject json = Json.createObjectBuilder()
        .add("translation", result == null ? "" : result)
        .build();

    return Response.ok(json.toString()).build();
  }
}
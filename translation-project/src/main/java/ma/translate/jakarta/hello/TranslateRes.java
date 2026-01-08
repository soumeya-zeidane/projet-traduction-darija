package ma.translate.jakarta.hello;

import jakarta.annotation.security.RolesAllowed;
import jakarta.json.Json;
import jakarta.json.JsonObject;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.Context;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.core.SecurityContext;
import java.security.Principal;

@Path("translate")
@RolesAllowed("user")   // 🔐 PROTECTION
public class TranslateRes {
	

    @GET
    @Produces(MediaType.APPLICATION_JSON)
    public Response translate(@Context SecurityContext securityContext,
                              @QueryParam("text") String text) {

        Principal user = securityContext.getUserPrincipal();
        if (user == null) {
            return Response.status(Response.Status.UNAUTHORIZED)
                           .entity("{\"error\":\"Unauthorized\"}")
                           .build();
        }

        String result = LLMClient.translate(text, "darija");
        JsonObject json = Json.createObjectBuilder()
                              .add("translation", result)
                              .build();
        return Response.ok(json.toString()).build();
    }
}

package com.keling.app.planet
import com.keling.app.network.*
import io.ktor.client.engine.mock.*
import io.ktor.http.*
import io.ktor.http.content.TextContent
import kotlinx.coroutines.runBlocking
import org.junit.Assert.*
import org.junit.Test
class PlanetCreationTest {
 @Test fun statesAreNotEnterableUntilCompleted(){assertEquals("星球创建中",creationLabel("RUNNING"));assertEquals("创建失败",creationLabel("FAILED"));assertEquals("已创建",creationLabel("SUCCEEDED"))}
 @Test fun acceptedCreationCanBeRecoveredFromNewClientWithoutPollingOriginal()= runBlocking {
  val headers=headersOf(HttpHeaders.ContentType,"application/json")
  var starts=0
  val client=createApiHttpClient(MockEngine){engine{addHandler{r->
   if(r.method==HttpMethod.Post){starts++;assertTrue((r.body as TextContent).text.contains("stable-request"));respond("""{"id":"job","subject":"数学","status":"RUNNING"}""",HttpStatusCode.Accepted,headers)}
   else respond("""{"creations":[{"id":"job","subject":"数学","status":"RUNNING"}]}""",HttpStatusCode.OK,headers)
  }}}
  try { val first=PlanetApi("account",client,"https://test/api").create(GeneratePlanetInput("数学"),"stable-request")
   assertEquals("job",first.id)
   val reopened=PlanetApi("account",client,"https://test/api").creations()
   assertEquals(first,reopened.single());assertEquals(1,starts)
  }finally{client.close()}
 }
}

# RFC: Session Creation, GraphQL Integration, and Next.js Routing Fixes
# Objective

The objective was to set up how we create session based on receiptIds. This led to fixes and additions in the backend and additions to the frontend. 

# Backend Changes

Created new Session data entity and its corresponding SessionService, SessionRepository, and SessionController. 

 - SessionService helps graphql interact with our databse 
 - SessionController is handling graphql requests, looks into SessionRepository to see if is an existing session going on based on a receipt. 

# Frontend Updates (Next.js & GraphQL)

Added buttons on the side of where the receipts and also added next js routing to bring us to the live session. Right now the new page just displays the sesion uuid. 


# Next Steps
This is just a preminary set up to how our session Creation goes. Next steps include creating redis queue that will keep track of events as well as which sessionId its using. There can be logical changes done in the backend, currently SessionController doesn't check the SessionRepository, just automatically calles SessionService (this is logically fine because the database safeguards duplicates). 

On the frontend side we need to have the pages subscribe to the redis queue and parse the events making sure that they only update the ui based on events relevant to their sessionId and if they aren't stale. 
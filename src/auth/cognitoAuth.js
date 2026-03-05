import { CognitoUserPool, CognitoUser, AuthenticationDetails, CognitoUserAttribute } from 'amazon-cognito-identity-js'
import CryptoJS from 'crypto-js'

// Configuración desde variables de entorno (recomendado) o valores por defecto
const poolData = {
  UserPoolId: process.env.REACT_APP_COGNITO_USER_POOL_ID || 'us-east-1_cLk2dgPRj',
  ClientId: process.env.REACT_APP_COGNITO_CLIENT_ID || '4nf2ibakjsjtap8mi1b297spkh',
  ClientSecret: process.env.REACT_APP_COGNITO_CLIENT_SECRET || '1ark4sq6df8e7hc9oirh0ht70cq2bhj0e5ueaat35ici6ddm18ho', // si decides ponerlo (inseguro)
}

function calcSecretHash(username, clientId, clientSecret) {
  // SECRET_HASH = Base64( HMAC_SHA256(clientSecret, username + clientId) )
  const hmac = CryptoJS.HmacSHA256(username + clientId, clientSecret)
  return CryptoJS.enc.Base64.stringify(hmac)
}

function getUserPool() {
  return new CognitoUserPool({
    UserPoolId: poolData.UserPoolId,
    ClientId: poolData.ClientId,
  })
}

export function signIn(username, password) {
  return new Promise((resolve, reject) => {
    const userPool = getUserPool()

    const authDetailsConfig = {
      Username: username,
      Password: password,
    }
    // Si hay secret, calcula SECRET_HASH y lo añade
    if (poolData.ClientSecret && poolData.ClientSecret !== '1ark4sq6df8e7hc9oirh0ht70cq2bhj0e5ueaat35ici6ddm18ho') {
      authDetailsConfig.SecretHash = calcSecretHash(username, poolData.ClientId, poolData.ClientSecret)
    }

    const authDetails = new AuthenticationDetails(authDetailsConfig)

    const cognitoUser = new CognitoUser({
      Username: username,
      Pool: userPool,
    })

    cognitoUser.authenticateUser(authDetails, {
      onSuccess: (result) => {
        const accessToken = result.getAccessToken().getJwtToken()
        const idToken = result.getIdToken().getJwtToken()
        resolve({ accessToken, idToken, result })
      },
      onFailure: (err) => {
        reject(err)
      },
      newPasswordRequired: (userAttributes, requiredAttributes) => {
        reject({ newPasswordRequired: true, userAttributes, requiredAttributes })
      },
    })
  })
}

export function signUp({ username, password, attributes = {} }) {
  return new Promise((resolve, reject) => {
    const userPool = getUserPool()
    const attributeList = Object.keys(attributes).map((k) => new CognitoUserAttribute({ Name: k, Value: attributes[k] }))

    const clientMeta = {}
    // NOTE: amazon-cognito-identity-js does not accept SecretHash here; signup requests normally don't need it.

    userPool.signUp(username, password, attributeList, null, (err, result) => {
      if (err) return reject(err)
      resolve(result)
    }, clientMeta)
  })
}

export function signOut(username) {
  const userPool = getUserPool()
  const cognitoUser = userPool.getCurrentUser()
  if (cognitoUser) cognitoUser.signOut()
}

export default {
  signIn,
  signUp,
  signOut,
}

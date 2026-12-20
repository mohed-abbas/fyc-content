module Statut exposing (Statut(..), libelle)


type Statut
    = Active
    | Faite
    -- | Archivee


libelle : Statut -> String
libelle statut =
    case statut of
        Active ->
            "Active"

        Faite ->
            "Faite"

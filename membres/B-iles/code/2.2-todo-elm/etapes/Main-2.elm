module Main exposing (main)

import Browser
import Html exposing (Html, button, div, h1, input, li, span, text, ul)
import Html.Attributes exposing (class, classList, placeholder, value)
import Html.Events exposing (onClick, onInput, onSubmit)



-- MODÈLE


type Statut
    = Active
    | Faite


type alias Tache =
    { id : Int
    , titre : String
    , statut : Statut
    }


type alias Model =
    { taches : List Tache
    , saisie : String
    , prochainId : Int
    }


init : Model
init =
    { taches =
        [ Tache 1 "Faire les courses" Active
        , Tache 2 "Réviser Elm" Faite
        ]
    , saisie = ""
    , prochainId = 3
    }



-- MESSAGES


type Msg
    = SaisieModifiee String
    | Ajouter
    | Basculer Int
    | Supprimer Int



-- UPDATE


update : Msg -> Model -> Model
update msg model =
    case msg of
        SaisieModifiee texte ->
            { model | saisie = texte }

        Ajouter ->
            if String.isEmpty (String.trim model.saisie) then
                model

            else
                { model
                    | taches = model.taches ++ [ Tache model.prochainId model.saisie Active ]
                    , saisie = ""
                    , prochainId = model.prochainId + 1
                }

        Basculer id ->
            { model | taches = List.map (basculerSi id) model.taches }

        Supprimer id ->
            { model | taches = List.filter (\tache -> tache.id /= id) model.taches }


basculerSi : Int -> Tache -> Tache
basculerSi id tache =
    if tache.id == id then
        { tache | statut = basculer tache.statut }

    else
        tache


basculer : Statut -> Statut
basculer statut =
    case statut of
        Active ->
            Faite

        Faite ->
            Active



-- VIEW


view : Model -> Html Msg
view model =
    div [ class "app" ]
        [ h1 [] [ text "Mes tâches" ]
        , Html.form [ onSubmit Ajouter ]
            [ input [ placeholder "Nouvelle tâche", value model.saisie, onInput SaisieModifiee ] []
            , button [] [ text "Ajouter" ]
            ]
        , ul [] (List.map vueTache model.taches)
        ]


vueTache : Tache -> Html Msg
vueTache tache =
    li [ classList [ ( "faite", tache.statut == Faite ) ] ]
        [ span [ class "titre", onClick (Basculer tache.id) ] [ text tache.titre ]
        , span [ class "statut" ] [ text (libelle tache.statut) ]
        , button [ class "supprimer", onClick (Supprimer tache.id) ] [ text "×" ]
        ]


libelle : Statut -> String
libelle statut =
    case statut of
        Active ->
            "À faire"

        Faite ->
            "Terminée"


main : Program () Model Msg
main =
    Browser.sandbox { init = init, update = update, view = view }

module Main exposing (main)

import Browser
import Html exposing (Html, button, div, h1, input, li, p, span, text, ul)
import Html.Attributes exposing (class, classList, placeholder, value)
import Html.Events exposing (onClick, onInput, onSubmit)



-- MODÈLE


type Statut
    = Active
    | Faite
    | Archivee


type alias Tache =
    { id : Int
    , titre : String
    , statut : Statut
    }


type Filtre
    = Toutes
    | Actives
    | Faites
    | Archivees


type alias Model =
    { taches : List Tache
    , saisie : String
    , prochainId : Int
    , filtre : Filtre
    }


init : Model
init =
    { taches =
        [ Tache 1 "Faire les courses" Active
        , Tache 2 "Réviser Elm" Faite
        ]
    , saisie = ""
    , prochainId = 3
    , filtre = Toutes
    }



-- MESSAGES


type Msg
    = SaisieModifiee String
    | Ajouter
    | Basculer Int
    | Supprimer Int
    | Archiver Int
    | Restaurer Int
    | ChangerFiltre Filtre



-- UPDATE


update : Msg -> Model -> Model
update msg model =
    case msg of
        SaisieModifiee texte ->
            { model | saisie = texte }

        Ajouter ->
            if peutAjouter model.saisie model.taches then
                { model
                    | taches = model.taches ++ [ Tache model.prochainId (String.trim model.saisie) Active ]
                    , saisie = ""
                    , prochainId = model.prochainId + 1
                }

            else
                model

        Basculer id ->
            { model | taches = modifierStatut id basculer model.taches }

        Supprimer id ->
            { model | taches = List.filter (\tache -> tache.id /= id) model.taches }

        Archiver id ->
            { model | taches = modifierStatut id archiver model.taches }

        Restaurer id ->
            { model | taches = modifierStatut id restaurer model.taches }

        ChangerFiltre filtre ->
            { model | filtre = filtre }



-- FONCTIONS PURES


modifierStatut : Int -> (Statut -> Statut) -> List Tache -> List Tache
modifierStatut id changer taches =
    List.map
        (\tache ->
            if tache.id == id then
                { tache | statut = changer tache.statut }

            else
                tache
        )
        taches


basculer : Statut -> Statut
basculer statut =
    case statut of
        Active ->
            Faite

        Faite ->
            Active

        Archivee ->
            Archivee


archiver : Statut -> Statut
archiver statut =
    case statut of
        Active ->
            Active

        Faite ->
            Archivee

        Archivee ->
            Archivee


restaurer : Statut -> Statut
restaurer statut =
    case statut of
        Active ->
            Active

        Faite ->
            Faite

        Archivee ->
            Active


peutAjouter : String -> List Tache -> Bool
peutAjouter titre taches =
    let
        propre =
            String.toLower (String.trim titre)
    in
    propre /= "" && not (List.any (\tache -> String.toLower tache.titre == propre) taches)


resume : List Tache -> String
resume taches =
    case List.length (List.filter (\tache -> tache.statut == Active) taches) of
        0 ->
            "Aucune tâche restante"

        1 ->
            "1 tâche restante"

        n ->
            String.fromInt n ++ " tâches restantes"


visible : Filtre -> Tache -> Bool
visible filtre tache =
    case filtre of
        Toutes ->
            tache.statut /= Archivee

        Actives ->
            tache.statut == Active

        Faites ->
            tache.statut == Faite

        Archivees ->
            tache.statut == Archivee



-- VIEW


view : Model -> Html Msg
view model =
    div [ class "app" ]
        [ h1 [] [ text "Mes tâches" ]
        , Html.form [ onSubmit Ajouter ]
            [ input [ placeholder "Nouvelle tâche", value model.saisie, onInput SaisieModifiee ] []
            , button [] [ text "Ajouter" ]
            ]
        , div [ class "filtres" ]
            [ boutonFiltre model.filtre Toutes "Toutes"
            , boutonFiltre model.filtre Actives "Actives"
            , boutonFiltre model.filtre Faites "Faites"
            , boutonFiltre model.filtre Archivees "Archivées"
            ]
        , ul [] (List.map vueTache (List.filter (visible model.filtre) model.taches))
        , p [ class "resume" ] [ text (resume model.taches) ]
        ]


boutonFiltre : Filtre -> Filtre -> String -> Html Msg
boutonFiltre actuel filtre etiquette =
    button [ classList [ ( "choisi", actuel == filtre ) ], onClick (ChangerFiltre filtre) ] [ text etiquette ]


vueTache : Tache -> Html Msg
vueTache tache =
    li [ classList [ ( "faite", tache.statut == Faite ) ] ]
        ([ span [ class "titre", onClick (Basculer tache.id) ] [ text tache.titre ]
         , span [ class "statut" ] [ text (libelle tache.statut) ]
         ]
            ++ actions tache
            ++ [ button [ class "supprimer", onClick (Supprimer tache.id) ] [ text "×" ] ]
        )


actions : Tache -> List (Html Msg)
actions tache =
    case tache.statut of
        Active ->
            []

        Faite ->
            [ button [ onClick (Archiver tache.id) ] [ text "Archiver" ] ]

        Archivee ->
            [ button [ onClick (Restaurer tache.id) ] [ text "Restaurer" ] ]


libelle : Statut -> String
libelle statut =
    case statut of
        Active ->
            "À faire"

        Faite ->
            "Terminée"

        Archivee ->
            "Archivée"


main : Program () Model Msg
main =
    Browser.sandbox { init = init, update = update, view = view }

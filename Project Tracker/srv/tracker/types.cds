using {TrackerService} from '../tracker-service';

extend service TrackerService with {
  type HealthReasonItem {
    @Common.Label: '{i18n>HealthReasonItem.depth}'
    depth      : Integer;

    @Common.Label: '{i18n>HealthReasonItem.signal}'
    signal     : String(30);

    @Common.Label: '{i18n>HealthReasonItem.band}'
    band       : String(30);

    @Common.Label: '{i18n>HealthReasonItem.targetKind}'
    targetKind : String(30);

    @Common.Label: '{i18n>HealthReasonItem.target}'
    target     : String(120);

    @Common.Label: '{i18n>HealthReasonItem.detail}'
    detail     : String(200);
  };
}

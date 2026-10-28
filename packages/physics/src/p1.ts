export interface P1Effects {
    maskRect?: readonly [
        number,
        number,
        number,
        number
    ];
    physics?: {
        input: string;
        output: string;
    };
}
export function physics3(input: string, output: string) {
    return {
        Version: 3,
        Meta: {
            PhysicsSettingCount: 1,
            TotalInputCount: 1,
            TotalOutputCount: 1,
            VertexCount: 2,
            Fps: 60,
            EffectiveForces: { Gravity: { X: 0, Y: -1 }, Wind: { X: 0, Y: 0 } },
            PhysicsDictionary: [{ Id: 'P1Pendulum', Name: 'P1 pendulum' }],
        },
        PhysicsSettings: [
            {
                Id: 'P1Pendulum',
                Input: [
                    { Source: { Target: 'Parameter', Id: input }, Weight: 100, Type: 'X', Reflect: false },
                ],
                Output: [
                    {
                        Destination: { Target: 'Parameter', Id: output },
                        VertexIndex: 1,
                        Scale: 1,
                        Weight: 100,
                        Type: 'Angle',
                        Reflect: false,
                    },
                ],
                Vertices: [
                    { Position: { X: 0, Y: 0 }, Mobility: 0, Delay: 0, Acceleration: 0, Radius: 0 },
                    { Position: { X: 0, Y: 1 }, Mobility: 0.8, Delay: 0.2, Acceleration: 1, Radius: 1 },
                ],
                Normalization: {
                    Position: { Minimum: -1, Maximum: 1, Default: 0 },
                    Angle: { Minimum: -30, Maximum: 30, Default: 0 },
                },
            },
        ],
    };
}
